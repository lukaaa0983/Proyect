// Efectos de voz para las notas de audio del chat y de los grupos.
//  - Botón junto a la cámara → menú «Audios» → lista de efectos.
//  - El efecto se aplica al micrófono ANTES del MediaRecorder existente (chat.js):
//    el formato, el envío, la pausa, la vista previa y los gestos no cambian.
//  - «Normal» no toca el audio: devuelve el mismo stream del micrófono.
;(function () {
  'use strict'
  if (window.PGVoiceFX) return
  const pill = document.getElementById('pill')
  const camBtn = document.getElementById('camBtn')
  if (!pill || !camBtn) return

  const WORKLET_URL = '/js/voice-effects-worklet.js'
  const AC = window.AudioContext || window.webkitAudioContext
  const supported = !!(AC && window.AudioWorkletNode)

  // Efectos reales. Cada uno es una cadena de nodos de Web Audio / worklets.
  const EFFECTS = [
    { id: 'normal',   label: 'Normal' },
    { id: 'ardilla',  label: 'Tupai / Ardilla' },
    { id: 'robot',    label: 'Robot' },
    { id: 'grave',    label: 'Voz grave' },
    { id: 'helio',    label: 'Helio' },
    { id: 'monstruo', label: 'Monstruo' }
  ]

  let current = 'normal'
  let ctx = null
  let ctxReady = null

  // ---------- Audio ----------
  function toast(t) { if (typeof vrToast === 'function') vrToast(t) }

  function ensureContext() {
    if (!supported) return Promise.reject(new Error('unsupported'))
    if (ctxReady) return ctxReady
    ctx = new AC({ latencyHint: 'interactive' })
    ctxReady = ctx.audioWorklet.addModule(WORKLET_URL).then(() => ctx).catch(e => { ctx = null; ctxReady = null; throw e })
    return ctxReady
  }

  function worklet(name, opts) {
    return new AudioWorkletNode(ctx, name, {
      numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1],
      channelCount: 1, channelCountMode: 'explicit', processorOptions: opts || {}
    })
  }
  function biquad(type, freq, gain, q) {
    const f = ctx.createBiquadFilter()
    f.type = type; f.frequency.value = freq
    if (gain != null) f.gain.value = gain
    if (q != null) f.Q.value = q
    return f
  }
  function gainNode(v) { const g = ctx.createGain(); g.gain.value = v; return g }
  function softClip(k) {
    const ws = ctx.createWaveShaper()
    const n = 2048, c = new Float32Array(n), norm = Math.tanh(k)
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(k * x) / norm }
    ws.curve = c; ws.oversample = '2x'
    return ws
  }

  function chain(id) {
    switch (id) {
      case 'ardilla':  return [worklet('pg-shift', { ratio: 1.7 }), biquad('highshelf', 3000, 3)]
      case 'grave':    return [worklet('pg-shift', { ratio: 0.78 }), biquad('lowshelf', 200, 3)]
      case 'helio':    return [worklet('pg-shift', { ratio: 1.2 }), worklet('pg-formant', { alpha: 1.45 })]
      case 'robot':    return [worklet('pg-robot', { hz: 105, gain: 0.006 })]
      case 'monstruo': return [worklet('pg-shift', { ratio: 0.62 }), biquad('lowshelf', 250, 6), softClip(2.5), biquad('lowpass', 4500, null, 0.7), gainNode(0.3)]
      default: return null
    }
  }

  // Devuelve un MediaStream con el efecto aplicado al micrófono.
  // Detener sus pistas (lo hace chat.js al terminar) libera también el micrófono y los nodos.
  async function process(stream) {
    if (current === 'normal') return stream
    await ensureContext()
    if (ctx.state !== 'running') { try { await ctx.resume() } catch (e) {} }
    if (ctx.state !== 'running') throw new Error('audio-context-blocked')
    const nodes = chain(current)
    if (!nodes) return stream
    const src = ctx.createMediaStreamSource(stream)
    const dest = ctx.createMediaStreamDestination()
    dest.channelCount = 1
    const all = [src, ...nodes, dest]
    for (let i = 0; i < all.length - 1; i++) all[i].connect(all[i + 1])
    const out = dest.stream
    const track = out.getAudioTracks()[0]
    const origStop = track.stop.bind(track)
    let done = false
    track.stop = function () {
      origStop()
      if (done) return
      done = true
      stream.getTracks().forEach(t => t.stop())
      all.forEach(n => { try { n.disconnect() } catch (e) {} })
    }
    return out
  }

  window.PGVoiceFX = {
    active: () => current !== 'normal',
    process,
    get effect() { return current },
    effects: EFFECTS.map(e => e.id),
    supported
  }

  // ---------- Interfaz ----------
  const ICON_BTN = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16M4 12h16M4 19h10"/><circle cx="19" cy="19" r="2"/></svg>'
  const ICON_BACK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>'
  const ICON_NEXT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
  const ICON_CHECK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'

  const st = document.createElement('style')
  st.id = 'pg-vfx-style'
  st.textContent =
    'html #pill #vfxBtn.vfx-on{color:#00a884 !important}' +
    '#vfxMenu{position:fixed;right:8px;z-index:960;min-width:230px;max-width:calc(100vw - 16px);background:#1f2c34;border-radius:14px;padding:6px 0;box-shadow:0 6px 24px rgba(0,0,0,.55);color:#e9edef;font-family:inherit;user-select:none;-webkit-user-select:none}' +
    '#vfxMenu .vfx-row{display:flex;align-items:center;gap:12px;height:48px;padding:0 18px;font-size:16px;cursor:pointer}' +
    '#vfxMenu .vfx-row:active{background:#2a3942}' +
    '#vfxMenu .vfx-row .vfx-end{margin-left:auto;display:flex;color:#8696a0}' +
    '#vfxMenu .vfx-row.sel{color:#00a884}' +
    '#vfxMenu .vfx-row.sel .vfx-end{color:#00a884}' +
    '#vfxMenu .vfx-head{display:flex;align-items:center;gap:10px;height:48px;padding:0 8px;border-bottom:1px solid #2a3942;margin-bottom:4px;font-size:16px;font-weight:600}' +
    '#vfxMenu .vfx-back{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border:0;background:transparent;color:#e9edef;border-radius:50%;padding:0;cursor:pointer}' +
    '#vfxMenu .vfx-back:active{background:#2a3942}'
  document.head.appendChild(st)

  const btn = document.createElement('div')
  btn.className = 'pbtn'
  btn.id = 'vfxBtn'
  btn.setAttribute('role', 'button')
  btn.setAttribute('aria-label', 'Efectos de voz')
  btn.innerHTML = ICON_BTN
  camBtn.after(btn)

  let menu = null

  function closeMenu() { if (menu) { menu.remove(); menu = null } }

  function place() {
    const area = document.getElementById('inputArea')
    const r = (area || pill).getBoundingClientRect()
    menu.style.bottom = Math.round(window.innerHeight - r.top + 8) + 'px'
  }

  function paintBtn() {
    btn.classList.toggle('vfx-on', current !== 'normal')
    const e = EFFECTS.find(x => x.id === current)
    btn.title = 'Efectos de voz: ' + (e ? e.label : 'Normal')
  }

  function showMain() {
    menu.innerHTML = ''
    const row = document.createElement('div')
    row.className = 'vfx-row'
    row.innerHTML = '<span>Audios</span><span class="vfx-end">' + ICON_NEXT + '</span>'
    row.onclick = showAudios
    menu.appendChild(row)
  }

  function showAudios() {
    menu.innerHTML = ''
    const head = document.createElement('div')
    head.className = 'vfx-head'
    const back = document.createElement('button')
    back.type = 'button'
    back.className = 'vfx-back'
    back.setAttribute('aria-label', 'Volver')
    back.innerHTML = ICON_BACK
    back.onclick = showMain
    const title = document.createElement('span')
    title.textContent = 'Audios'
    head.append(back, title)
    menu.appendChild(head)
    EFFECTS.forEach(e => {
      const row = document.createElement('div')
      row.className = 'vfx-row' + (e.id === current ? ' sel' : '')
      row.dataset.fx = e.id
      const lb = document.createElement('span')
      lb.textContent = e.label
      const end = document.createElement('span')
      end.className = 'vfx-end'
      end.innerHTML = e.id === current ? ICON_CHECK : ''
      row.append(lb, end)
      row.onclick = () => choose(e.id)
      menu.appendChild(row)
    })
  }

  function choose(id) {
    if (id !== 'normal' && !supported) {
      toast('Este navegador no admite efectos de voz')
      return
    }
    current = id
    paintBtn()
    showAudios()
    // En «Normal» se libera el audio del navegador; con un efecto se deja listo para no perder el inicio de la nota
    if (id === 'normal') { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); return }
    // Prepara el audio ahora (con un gesto del usuario) para que grabar no se retrase
    ensureContext().then(() => ctx.state !== 'running' && ctx.resume().catch(() => {})).catch(() => toast('No se pudieron cargar los efectos de voz'))
  }

  function openMenu() {
    if (menu) return closeMenu()
    menu = document.createElement('div')
    menu.id = 'vfxMenu'
    document.body.appendChild(menu)
    place()
    showMain()
  }

  btn.addEventListener('click', e => { e.stopPropagation(); openMenu() })
  // Cierra al tocar fuera, sin bloquear ese toque (por ejemplo, empezar a grabar)
  document.addEventListener('pointerdown', e => {
    if (!menu) return
    if (menu.contains(e.target) || btn.contains(e.target)) return
    closeMenu()
  }, true)
  window.addEventListener('resize', () => { if (menu) place() })
  paintBtn()
})()
