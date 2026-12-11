// Notas de voz estilo WhatsApp en las burbujas: foto de perfil con micrófono, forma de onda real
// (calculada del propio audio), velocidad 1×/1,5×/2× y arrastre para adelantar.
// ViewOnce queda EXCLUIDO: esas burbujas no se tocan.
;(function () {
  'use strict'
  if (window.__pgVoice || typeof messagesEl === 'undefined' || typeof chatId === 'undefined') return
  window.__pgVoice = true

  const N = 38
  const IC = {
    play: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    person: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c0-4 3.4-6 7.5-6s7.5 2 7.5 6z"/></svg>'
  }

  const st = document.createElement('style')
  st.id = 'pg-voice-css'
  st.textContent =
    '.pg-vn{display:flex;align-items:center;gap:10px;width:min(270px,66vw);padding:4px 2px 0;position:relative;box-sizing:border-box}' +
    '.pg-vn-av{position:relative;width:48px;height:48px;flex:0 0 48px}' +
    '.pg-vn.recv .pg-vn-av{order:3}' +
    '.pg-vn-img{width:100%;height:100%;border-radius:50%;background:#6a7175 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#cfd4d6;overflow:hidden}' +
    '.pg-vn-mic{position:absolute;right:-5px;bottom:-3px;color:#8696a0;display:flex;filter:drop-shadow(0 0 1.5px rgba(0,0,0,.7))}' +
    '.pg-vn.recv .pg-vn-mic{right:auto;left:-5px}' +
    '.pg-vn.unplayed .pg-vn-mic{color:#21c063}.pg-vn.played .pg-vn-mic{color:#53bdeb}' +
    '.pg-vn-rate{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:26px;border:0;border-radius:13px;background:rgba(233,237,239,.22);color:#e9edef;font:600 13px system-ui,sans-serif;padding:0 9px;cursor:pointer;white-space:nowrap}' +
    '.pg-vn.playing .pg-vn-rate{display:block}.pg-vn.playing .pg-vn-img,.pg-vn.playing .pg-vn-mic{visibility:hidden}' +
    '.pg-vn-play{flex:0 0 32px;width:32px;height:40px;border:0;background:transparent;color:#aebac1;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.pg-vn-wave{flex:1;min-width:0;height:34px;position:relative;touch-action:none;cursor:pointer}' +
    '.pg-vn-bars{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;pointer-events:none}' +
    '.pg-vn-bars span{width:3px;height:3px;border-radius:2px;background:rgba(233,237,239,.38);transition:height .25s}' +
    '.pg-vn-bars span.on{background:#e9edef}' +
    '.pg-vn-knob{position:absolute;top:50%;left:0;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:#53bdeb;pointer-events:none}' +
    '.pg-vn.sent .pg-vn-knob{background:#d1d7db}' +
    '.pg-vn-dur{position:absolute;bottom:-17px;font-size:11px;color:rgba(233,237,239,.65);font-variant-numeric:tabular-nums;pointer-events:none}' +
    '.pg-vn.sent .pg-vn-dur{left:104px}.pg-vn.recv .pg-vn-dur{left:46px}' +
    '.bubble.pg-audio .msg-time{min-height:15px}'
  document.head.appendChild(st)

  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }

  // ---- fotos de perfil ----
  let mePfp = null
  const myPfp = () => mePfp || (mePfp = fetch('/api/me').then(r => r.json()).then(r => (r && r.url) || '').catch(() => ''))
  const pfpOf = m => m.fromMe ? myPfp() : (typeof getPfp === 'function' ? getPfp(m.senderId || chatId) : Promise.resolve(''))

  // ---- audios recibidos ya escuchados en este navegador (micrófono verde → azul) ----
  const PKEY = 'vnPlayed'
  let played
  try { played = new Set(JSON.parse(localStorage.getItem(PKEY) || '[]')) } catch (e) { played = new Set() }
  const markPlayed = id => {
    if (!id || played.has(id)) return
    played.add(id)
    try { localStorage.setItem(PKEY, JSON.stringify([...played].slice(-500))) } catch (e) {}
  }

  // ---- forma de onda real: se decodifica el audio (de a uno) y se toman los picos ----
  const cache = new Map()
  let queue = Promise.resolve(), octx = null
  function analyze(url) {
    if (cache.has(url)) return cache.get(url)
    const p = queue.then(async () => {
      const C = window.OfflineAudioContext
      if (!C) return null
      const data = await (await fetch(url)).arrayBuffer()
      octx = octx || new C(1, 1, 44100)
      const ab = await octx.decodeAudioData(data)
      const ch = ab.getChannelData(0), step = Math.max(1, Math.floor(ch.length / N)), out = []
      for (let i = 0; i < N; i++) {
        let mx = 0
        for (let j = i * step, e = Math.min(ch.length, j + step); j < e; j += 8) { const v = Math.abs(ch[j]); if (v > mx) mx = v }
        out.push(mx)
      }
      const top = Math.max(...out) || 1
      return { peaks: out.map(v => v / top), duration: ab.duration }
    }).catch(() => null)
    queue = p
    cache.set(url, p)
    return p
  }
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); if (e.target._load) e.target._load() } }), { rootMargin: '300px' })
    : null

  let current = null

  function build(m) {
    const id = m.waMessageKey && m.waMessageKey.id
    const el = document.createElement('div')
    el.className = 'pg-vn ' + (m.fromMe ? 'sent' : 'recv')
    if (!m.fromMe) el.classList.add(played.has(id) ? 'played' : 'unplayed')
    el.innerHTML =
      '<div class="pg-vn-av"><div class="pg-vn-img">' + IC.person + '</div><span class="pg-vn-mic">' + IC.mic + '</span><button type="button" class="pg-vn-rate">1×</button></div>' +
      '<button type="button" class="pg-vn-play" aria-label="Reproducir">' + IC.play + '</button>' +
      '<div class="pg-vn-wave"><div class="pg-vn-bars">' + '<span></span>'.repeat(N) + '</div><i class="pg-vn-knob"></i></div>' +
      '<span class="pg-vn-dur">0:00</span>'
    const img = el.querySelector('.pg-vn-img'), playBtn = el.querySelector('.pg-vn-play'), rateBtn = el.querySelector('.pg-vn-rate')
    const wave = el.querySelector('.pg-vn-wave'), knob = el.querySelector('.pg-vn-knob'), durTxt = el.querySelector('.pg-vn-dur').firstChild
    const bars = [...el.querySelectorAll('.pg-vn-bars span')]

    pfpOf(m).then(u => {
      if (!u) return
      const im = new Image()
      im.onload = () => { img.innerHTML = ''; img.style.backgroundImage = 'url("' + u + '")' }
      im.src = u
    })

    let audio = null, total = 0, raf = 0, rate = 1, lastOn = -1
    const RATES = [1, 1.5, 2]
    const length = () => total || (audio && isFinite(audio.duration) ? audio.duration : 0)
    const paint = () => {
      const L = length(), c = audio ? audio.currentTime : 0, k = L ? Math.min(1, c / L) : 0
      knob.style.left = (k * 100) + '%'
      const on = Math.round(k * N)
      if (on !== lastOn) { lastOn = on; bars.forEach((b, i) => b.classList.toggle('on', i < on)) }
      // nodeValue (no textContent) para no disparar los MutationObserver del chat en cada cuadro
      durTxt.nodeValue = fmt(audio && (c > 0 || !audio.paused) ? c : L)
    }
    const loop = () => { paint(); if (audio && !audio.paused) raf = requestAnimationFrame(loop) }
    const ctl = { pause: () => { if (audio) audio.pause() } }
    const ensure = () => {
      if (audio) return audio
      audio = new Audio(m.mediaUrl)
      audio.preload = 'auto'
      audio.playbackRate = rate
      audio.onloadedmetadata = paint
      audio.onplay = () => { el.classList.add('playing'); playBtn.innerHTML = IC.pause; cancelAnimationFrame(raf); loop() }
      audio.onpause = () => { el.classList.remove('playing'); playBtn.innerHTML = IC.play; cancelAnimationFrame(raf); paint() }
      audio.onended = () => { try { audio.currentTime = 0 } catch (e) {} paint(); if (current === ctl) current = null }
      return audio
    }
    const toggle = () => {
      const a = ensure()
      if (a.paused) {
        if (current && current !== ctl) current.pause()
        current = ctl
        a.playbackRate = rate
        a.play().catch(() => {})
        if (!m.fromMe && id) { markPlayed(id); el.classList.remove('unplayed'); el.classList.add('played') }
      } else a.pause()
    }
    playBtn.onclick = e => { e.stopPropagation(); toggle() }
    rateBtn.onclick = e => {
      e.stopPropagation()
      rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]
      rateBtn.textContent = (rate === 1.5 ? '1,5' : rate) + '×'
      if (audio) audio.playbackRate = rate
    }

    // adelantar / atrasar tocando o arrastrando sobre la onda
    let dragging = false
    const seekTo = x => {
      const r = wave.getBoundingClientRect(), k = Math.max(0, Math.min(1, (x - r.left) / r.width))
      const a = ensure()
      const apply = () => { const L = length(); if (L) { try { a.currentTime = k * L } catch (e) {} paint() } }
      if (length()) apply(); else a.addEventListener('loadedmetadata', apply, { once: true })
    }
    wave.addEventListener('pointerdown', e => { e.stopPropagation(); dragging = true; try { wave.setPointerCapture(e.pointerId) } catch (er) {} seekTo(e.clientX) })
    wave.addEventListener('pointermove', e => { if (dragging) seekTo(e.clientX) })
    const stop = () => { dragging = false }
    wave.addEventListener('pointerup', stop)
    wave.addEventListener('pointercancel', stop)
    // que arrastrar sobre la onda no active «deslizar para responder» ni el menú de pulsación larga
    ;['touchstart', 'touchmove'].forEach(t => wave.addEventListener(t, e => e.stopPropagation(), { passive: true }))

    el._load = () => analyze(m.mediaUrl).then(r => {
      if (!r) return
      total = r.duration
      r.peaks.forEach((v, i) => { if (bars[i]) bars[i].style.height = Math.round(3 + Math.pow(v, 0.7) * 25) + 'px' })
      paint()
    })
    if (io) io.observe(el); else el._load()
    paint()
    return el
  }

  function enhance(bubble) {
    const m = bubble._m
    if (!m || m.type !== 'audio' || !m.mediaUrl || m.isViewOnce) return
    const body = bubble.querySelector('.msg-body')
    if (!body || body.classList.contains('viewonce-bubble') || body.querySelector('.viewonce-bubble')) return
    const old = body.querySelector('.audio-player')
    if (!old) return
    old.replaceWith(build(m))
    const t = bubble.querySelector('.msg-time')
    if (t && t.parentNode !== body) body.appendChild(t)
  }

  let raf = 0
  const scan = () => {
    raf = 0
    messagesEl.querySelectorAll('.bubble').forEach(b => { if (b._m && b._m.type === 'audio') enhance(b) })
    // micrófono azul en mis audios cuando WhatsApp avisa que se reprodujeron (estado 5)
    messagesEl.querySelectorAll('.pg-vn.sent').forEach(v => {
      const b = v.closest('.bubble')
      v.classList.toggle('played', !!(b && b._m && b._m.status >= 5))
    })
  }
  new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(scan) }).observe(messagesEl, { childList: true, subtree: true })
  scan()
})()
