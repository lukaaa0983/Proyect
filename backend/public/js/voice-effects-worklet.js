// Procesadores de audio para los efectos de voz de las notas de audio.
// Corren en el hilo de audio (AudioWorklet): no tocan la interfaz ni el envío.
//  - pg-shift   : cambia el tono (WSOLA + remuestreo), conserva la duración.
//  - pg-formant : mueve las formantes sin cambiar el tono (voz "de helio").
//  - pg-robot   : robotización por fase cero (tono monótono).
'use strict'

const TWO_PI = Math.PI * 2

// ---------- FFT radix-2 en sitio ----------
class FFT {
  constructor(n) {
    this.n = n
    this.rev = new Uint32Array(n)
    let bits = 0
    while ((1 << bits) < n) bits++
    for (let i = 0; i < n; i++) {
      let r = 0
      for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b)
      this.rev[i] = r
    }
    this.cos = new Float32Array(n / 2)
    this.sin = new Float32Array(n / 2)
    for (let i = 0; i < n / 2; i++) {
      this.cos[i] = Math.cos(TWO_PI * i / n)
      this.sin[i] = -Math.sin(TWO_PI * i / n)
    }
  }
  // inverse=true calcula la inversa SIN dividir por n
  transform(re, im, inverse) {
    const n = this.n, rev = this.rev
    for (let i = 0; i < n; i++) {
      const j = rev[i]
      if (j > i) {
        let t = re[i]; re[i] = re[j]; re[j] = t
        t = im[i]; im[i] = im[j]; im[j] = t
      }
    }
    const sgn = inverse ? -1 : 1
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size
      for (let start = 0; start < n; start += size) {
        for (let k = 0, t = 0; k < half; k++, t += step) {
          const wr = this.cos[t], wi = sgn * this.sin[t]
          const a = start + k, b = a + half
          const xr = re[b] * wr - im[b] * wi
          const xi = re[b] * wi + im[b] * wr
          re[b] = re[a] - xr; im[b] = im[a] - xi
          re[a] += xr; im[a] += xi
        }
      }
    }
  }
}

// ---------- Base STFT (hilo de audio, muestra a muestra) ----------
class StftBase extends AudioWorkletProcessor {
  constructor(N, hop) {
    super()
    this.N = N
    this.hop = hop
    this.fft = new FFT(N)
    this.win = new Float32Array(N)
    for (let i = 0; i < N; i++) this.win[i] = 0.5 - 0.5 * Math.cos(TWO_PI * i / N)
    this.re = new Float32Array(N)
    this.im = new Float32Array(N)
    this.inRing = new Float32Array(N)
    this.outRing = new Float32Array(N)
    this.w = 0           // posición de escritura (módulo N)
    this.count = 0       // muestras recibidas
  }
  frame() { throw new Error('frame() no implementado') }
  process(inputs, outputs) {
    const inp = inputs[0] && inputs[0][0]
    const out = outputs[0][0]
    if (!out) return true
    const N = this.N, hop = this.hop
    for (let i = 0; i < out.length; i++) {
      this.inRing[this.w] = inp ? inp[i] : 0
      this.w = (this.w + 1) % N
      this.count++
      if (this.count >= N && (this.count - N) % hop === 0) this.frame()
      // la muestra más antigua ya no recibirá más aportes
      out[i] = this.outRing[this.w]
      this.outRing[this.w] = 0
    }
    return true
  }
  // carga la ventana actual (últimas N muestras) en re/im
  load() {
    const N = this.N
    for (let i = 0; i < N; i++) {
      this.re[i] = this.inRing[(this.w + i) % N] * this.win[i]
      this.im[i] = 0
    }
  }
  // suma re[] a la salida: la muestra i del marco corresponde a la posición (w+i)%N
  add(scale, useWin) {
    const N = this.N
    for (let i = 0; i < N; i++) {
      this.outRing[(this.w + i) % N] += this.re[i] * scale * (useWin ? this.win[i] : 1)
    }
  }
}

// ---------- Formantes ----------
class FormantProcessor extends StftBase {
  constructor(options) {
    super(1024, 256)
    const o = (options && options.processorOptions) || {}
    this.alpha = o.alpha || 1.4
    this.mag = new Float32Array(this.N / 2 + 1)
    this.env = new Float32Array(this.N / 2 + 1)
    this.pow = new Float32Array(this.N / 2 + 2)
    this.half = 10   // media ventana de suavizado de la envolvente (bins)
  }
  frame() {
    const N = this.N, M = N / 2, re = this.re, im = this.im
    this.load()
    this.fft.transform(re, im, false)
    const mag = this.mag, env = this.env, pow = this.pow
    pow[0] = 0
    for (let k = 0; k <= M; k++) {
      mag[k] = Math.hypot(re[k], im[k])
      pow[k + 1] = pow[k] + mag[k] * mag[k]
    }
    const h = this.half
    for (let k = 0; k <= M; k++) {
      const a = Math.max(0, k - h), b = Math.min(M, k + h)
      env[k] = Math.sqrt((pow[b + 1] - pow[a]) / (b - a + 1)) + 1e-9
    }
    // nueva magnitud: la fina (armónicos) se queda donde está; la envolvente se desplaza
    const alpha = this.alpha
    for (let k = 0; k <= M; k++) {
      const src = k / alpha
      const i0 = Math.min(M, Math.floor(src)), i1 = Math.min(M, i0 + 1)
      const fr = src - i0
      const target = env[i0] * (1 - fr) + env[i1] * fr
      let g = target / env[k]
      if (g > 6) g = 6
      const m = mag[k] * g
      const c = mag[k] > 1e-12 ? m / mag[k] : 0
      re[k] *= c; im[k] *= c
      if (k > 0 && k < M) { re[N - k] = re[k]; im[N - k] = -im[k] }
    }
    im[0] = 0; im[M] = 0
    this.fft.transform(re, im, true)
    this.add(1 / N / 1.5, true)   // Hann² con solape 4 suma 1.5
  }
}

// ---------- Robot ----------
class RobotProcessor extends StftBase {
  constructor(options) {
    const o = (options && options.processorOptions) || {}
    const hz = o.hz || 105
    super(1024, Math.max(64, Math.round(sampleRate / hz)))
    this.gain = o.gain || 1
  }
  frame() {
    const N = this.N, M = N / 2, re = this.re, im = this.im
    this.load()
    this.fft.transform(re, im, false)
    for (let k = 0; k <= M; k++) {
      re[k] = Math.hypot(re[k], im[k]); im[k] = 0
      if (k > 0 && k < M) { re[N - k] = re[k]; im[N - k] = 0 }
    }
    this.fft.transform(re, im, true)
    // fase cero: el pulso queda en el índice 0; se centra en el marco
    const tmp = this._tmp || (this._tmp = new Float32Array(N))
    for (let i = 0; i < N; i++) tmp[(i + M) % N] = re[i]
    for (let i = 0; i < N; i++) re[i] = tmp[i]
    // Compensa el solape (la ventana de análisis ya afina los bordes)
    this.add(this.gain * this.hop / N / 0.5 / 4, false)
  }
  process(inputs, outputs) {
    super.process(inputs, outputs)
    const out = outputs[0][0]
    if (out) for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i])   // limitador suave: nunca satura
    return true
  }
}

// ---------- Cambio de tono (WSOLA + remuestreo) ----------
class ShiftProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super()
    const o = (options && options.processorOptions) || {}
    this.r = o.ratio || 1
    const hs = Math.round(sampleRate * 0.010)          // salto de síntesis ≈ 10 ms
    this.Hs = hs
    this.L = hs * 2
    this.Ha = hs / this.r                               // salto de análisis ideal
    this.S = Math.round(sampleRate * 0.010)             // búsqueda ±10 ms
    this.win = new Float32Array(this.L)
    for (let i = 0; i < this.L; i++) this.win[i] = 0.5 - 0.5 * Math.cos(TWO_PI * i / this.L)
    this.MASK = (1 << 16) - 1
    this.inBuf = new Float32Array(this.MASK + 1)
    this.inCount = 0                                    // muestras recibidas
    this.stBuf = new Float32Array(this.MASK + 1)        // señal estirada
    this.stCount = 0                                    // muestras estiradas listas
    this.acc = new Float32Array(this.L)
    this.k = 0
    this.prev = -1                                      // inicio elegido del marco previo
    this.rp = 0                                         // lectura (fraccionaria) en la señal estirada
    this.started = false
  }
  inAt(i) { return i < 0 ? 0 : this.inBuf[i & this.MASK] }
  step() {
    const Hs = this.Hs, L = this.L, S = this.S
    const ideal = Math.round(this.k * this.Ha)
    if (this.inCount < ideal + S + L + 1) return false
    let best = ideal
    if (this.prev >= 0) {
      const tgt = this.prev + Hs
      let bestScore = -Infinity
      for (let d = -S; d <= S; d += 2) {
        const c = ideal + d
        if (c < 0) continue
        let dot = 0, en = 1e-6
        for (let i = 0; i < Hs; i += 4) {
          const x = this.inAt(c + i)
          dot += x * this.inAt(tgt + i)
          en += x * x
        }
        const sc = dot / Math.sqrt(en)
        if (sc > bestScore) { bestScore = sc; best = c }
      }
    }
    const acc = this.acc, win = this.win
    for (let i = 0; i < L; i++) acc[i] += this.inAt(best + i) * win[i]
    for (let i = 0; i < Hs; i++) this.stBuf[(this.stCount + i) & this.MASK] = acc[i]
    this.stCount += Hs
    acc.copyWithin(0, Hs)
    acc.fill(0, L - Hs)
    this.prev = best
    this.k++
    return true
  }
  process(inputs, outputs) {
    const inp = inputs[0] && inputs[0][0]
    const out = outputs[0][0]
    if (!out) return true
    for (let i = 0; i < out.length; i++) {
      this.inBuf[this.inCount & this.MASK] = inp ? inp[i] : 0
      this.inCount++
    }
    while (this.step()) {}
    const r = this.r
    for (let i = 0; i < out.length; i++) {
      const p = Math.floor(this.rp)
      if (p + 2 < this.stCount) {
        const f = this.rp - p
        const a = this.stBuf[p & this.MASK], b = this.stBuf[(p + 1) & this.MASK]
        out[i] = a + (b - a) * f
        this.rp += r
      } else {
        out[i] = 0
      }
    }
    return true
  }
}

registerProcessor('pg-formant', FormantProcessor)
registerProcessor('pg-robot', RobotProcessor)
registerProcessor('pg-shift', ShiftProcessor)
