// Controles, menú y selector de llamadas grupales estilo WhatsApp. Solo actúa en chats @g.us.
;(function () {
  'use strict'
  if (typeof chatId === 'undefined' || !chatId.endsWith('@g.us') || window.PGGroupCall) return
  var d = document
  var $ = function (id) { return d.getElementById(id) }
  var LINE = {
    phone: '<path d="M5 4h3.5l1.8 4.6-2.4 1.6a12.5 12.5 0 0 0 5.9 5.9l1.6-2.4L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.5 20 4 13.500 3.5 5.600A1.5 1.5 0 0 1 5 4z"/>',
    video: '<rect x="2.5" y="5.5" width="13.5" height="13" rx="2.2"/><path d="M16 10.5l5.5-3.5v10L16 13.5"/>',
    people: '<circle cx="9" cy="7.5" r="3.5"/><path d="M3 19.5v-1c0-3 2.7-4.5 6-4.5 1.2 0 2.3.2 3.2.6M14 17l2.5 2.5 5-5"/>',
    link: '<path d="M10 8H7a4 4 0 0 0 0 8h3M14 8h3a4 4 0 0 1 0 8h-3M8.5 12h7"/>',
    down: '<path d="M7 10l5 5 5-5"/>',
    check: '<path d="M6 12.5l4 4 8-8.5"/>'
  }
  var SOLID = {
    caret: '<path d="M7 10l5 5 5-5z"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c0-4 3.5-6 7.5-6s7.5 2 7.5 6z"/>',
    phone: '<path d="M5 3.5h3.6l1.7 4.6-2.2 1.6c1.2 2.6 3.4 4.8 6.1 6.1l1.6-2.2 4.7 1.7v3.6c0 1-.9 1.6-1.9 1.6C10.5 20 4 13.500 3.500 5.400c0-1 .5-1.900 1.500-1.900z"/>',
    video: '<rect x="2" y="5" width="14" height="14" rx="2.5"/><path d="M17 10l5-3.5v11L17 14z"/>'
  }
  function svg(p, size, solid) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true" ' +
      (solid ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"') + '>' + p + '</svg>'
  }
  function el(tag, cls, text) {
    var e = d.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  function btn(cls, text, fn) {
    var b = el('button', cls, text)
    b.type = 'button'
    if (fn) b.onclick = fn
    return b
  }
  var toastTimer
  function toast(t) {
    var e = $('pgToast')
    if (!e) { e = el('div'); e.id = 'pgToast'; d.body.appendChild(e) }
    e.textContent = t
    e.style.display = 'block'
    clearTimeout(toastTimer)
    toastTimer = setTimeout(function () { e.style.display = 'none' }, 3200)
  }

  var style = el('style')
  style.id = 'pg-group-call-css'
  style.textContent =
    '#header #hdrVideo,#header #hdrCall{display:none}' +
    '#pgCallBtn{height:54px;width:62px;flex:0 0 62px;border:0;margin:0;padding:0;background:transparent;color:#f8f9fd;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '#pgCallBtn svg+svg{color:#c5cbd0;margin-left:1px}' +
    '#pgCallBtn:active,#pgCallBtn[aria-expanded="true"]{background:rgba(255,255,255,.08);border-radius:24px}' +
    '#pgCallMenu{position:fixed;z-index:965;box-sizing:border-box;width:max-content;min-width:220px;max-width:calc(100vw - 16px);overflow-y:auto;padding:6px 0;background:#151a1e;border-radius:16px;box-shadow:0 4px 16px rgba(0,0,0,.45);font-family:system-ui,sans-serif;transform-origin:top right;animation:pgPop .18s cubic-bezier(.2,.8,.2,1)}' +
    '#pgCallMenu button{display:flex;align-items:center;gap:18px;width:100%;min-height:52px;padding:8px 20px 8px 16px;border:0;background:transparent;color:#f1f3f4;font:16px system-ui,sans-serif;text-align:left}' +
    '#pgCallMenu button:active{background:#232a30}#pgCallMenu svg{flex:0 0 24px;color:#aeb6bc}#pgCallMenu .pg-sep{height:1px;background:#2b3238}' +
    '#pgLayer{position:fixed;inset:0;z-index:985;background:rgba(0,0,0,.4);display:flex;flex-direction:column;justify-content:flex-end;font-family:system-ui,sans-serif;color:#f1f3f4;animation:pgFade .2s}' +
    '#pgLayer button{font-family:inherit;cursor:pointer}' +
    '#pgSheet{background:#151a1e;border-radius:28px 28px 0 0;max-height:85dvh;display:flex;flex-direction:column;animation:pgUp .26s cubic-bezier(.2,.8,.2,1)}' +
    '#pgSheet .grip{width:32px;height:4px;border-radius:2px;background:#8d9499;margin:10px auto 6px}' +
    '#pgSheet .row{display:flex;align-items:center;gap:16px;width:100%;box-sizing:border-box;min-height:66px;padding:8px 16px;border:0;background:transparent;color:inherit;text-align:left;font-size:16px}' +
    '#pgSheet .head{margin:0 16px;width:auto;padding:12px 0;border-bottom:1px solid #2b3238}' +
    '#pgSheet .av{width:40px;height:40px;flex:0 0 40px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#2d2c53;color:#a892ff;background-size:cover}' +
    '#pgSheet .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pgSheet .sub{font-size:13px;color:#8696a0;margin-top:3px}' +
    '#pgSheet .down{width:36px;height:36px;flex:0 0 36px;border:0;padding:0;border-radius:50%;background:#2a3035;color:#fff;display:flex;align-items:center;justify-content:center}' +
    '#pgSheet .list{overflow:auto;padding:8px 0;min-height:80px}' +
    '#pgSheet .dot{width:24px;height:24px;flex:0 0 24px;box-sizing:border-box;border:1.5px solid #3a4248;border-radius:50%;display:flex;align-items:center;justify-content:center;color:transparent;transition:background .15s}' +
    '#pgSheet [aria-checked="true"] .dot{background:#21c063;border-color:#21c063;color:#0b1014}' +
    '#pgSheet .foot{display:flex;gap:12px;padding:16px 18px calc(16px + env(safe-area-inset-bottom));border-top:1px solid #2b3238}' +
    '#pgSheet .foot button{flex:1;height:40px;border:0;border-radius:20px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;font-weight:600;background:#103628;color:#d6fbd3}' +
    '#pgSheet .foot button+button{background:#21c063;color:#0b1014}#pgSheet .foot button:disabled{background:#20262a;color:#4a545a;cursor:default}' +
    '#pgDialog{margin:auto;width:min(330px,calc(100vw - 48px));box-sizing:border-box;background:#1f272a;border-radius:24px;padding:22px 22px 12px;animation:pgPop .18s}' +
    '#pgDialog .t{font-size:18px}#pgDialog .m{font-size:14px;line-height:1.45;color:#aebac1;margin:10px 0 8px;overflow-wrap:anywhere}' +
    '#pgDialog .acts{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:4px}#pgDialog .acts>*{border:0;background:transparent;color:#21c063;font-size:15px;font-weight:600;padding:12px;text-decoration:none}' +
    '@keyframes pgPop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}@keyframes pgUp{from{transform:translateY(100%)}to{transform:none}}@keyframes pgFade{from{opacity:0}to{opacity:1}}' +
    '@media(prefers-reduced-motion:reduce){#pgCallMenu,#pgLayer,#pgSheet,#pgDialog{animation:none}}'
  d.head.appendChild(style)

  // ───────── menú ─────────
  function closeMenu(focus) {
    var m = $('pgCallMenu'), b = $('pgCallBtn')
    if (m) m.remove()
    if (b) { b.setAttribute('aria-expanded', 'false'); if (focus) b.focus() }
  }
  function place() {
    var m = $('pgCallMenu'), b = $('pgCallBtn')
    if (!m || !b) return
    var r = b.getBoundingClientRect(), vw = d.documentElement.clientWidth, top = r.bottom + 2
    m.style.top = top + 'px'
    m.style.maxHeight = Math.max(120, window.innerHeight - top - 8) + 'px'
    m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, vw - m.offsetWidth - 8)) + 'px'
  }
  function openMenu() {
    var m = el('div'); m.id = 'pgCallMenu'; m.setAttribute('role', 'menu')
    ;[['phone', 'Llamada', function () { askSend(false, []) }],
      ['video', 'Videollamada', function () { askSend(true, []) }],
      ['people', 'Seleccionar personas', openSelector],
      ['link', 'Enviar enlace de llamada', askType]].forEach(function (it, i) {
      if (i === 2) m.appendChild(el('div', 'pg-sep'))
      var b = btn('', null, function () { closeMenu(); it[2]() })
      b.setAttribute('role', 'menuitem')
      b.innerHTML = svg(LINE[it[0]], 24)
      b.appendChild(el('span', '', it[1]))
      m.appendChild(b)
    })
    d.body.appendChild(m)
    $('pgCallBtn').setAttribute('aria-expanded', 'true')
    place()
  }

  // ───────── capa (hoja o diálogo) con botón Atrás ─────────
  var pushed = false
  function show(child) {
    var l = $('pgLayer')
    if (!l) {
      l = el('div'); l.id = 'pgLayer'
      l.onclick = function (e) { if (e.target === l) hide() }
      d.body.appendChild(l)
      if (!pushed) { try { history.pushState({ pgCall: 1 }, ''); pushed = true } catch (e) {} }
    }
    l.innerHTML = ''
    l.appendChild(child)
  }
  function hide(fromPop) {
    var l = $('pgLayer'); if (l) l.remove()
    if (pushed) { pushed = false; if (fromPop !== true) history.back() }
  }
  function dialog(title, message, actions) {
    var box = el('div'); box.id = 'pgDialog'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title)
    box.appendChild(el('div', 't', title))
    box.appendChild(el('div', 'm', message))
    var a = el('div', 'acts')
    actions.forEach(function (x) { a.appendChild(x) })
    box.appendChild(a)
    show(box)
  }

  // ───────── envío del enlace ─────────
  var sending = false
  function send(video, targets) {
    if (sending) return
    sending = true
    hide()
    toast('Creando enlace…')
    fetch('/api/group-call', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId: chatId, video: video, targets: targets }) })
      .then(function (r) { return r.json() })
      .then(function (r) {
        sending = false
        if (!r.ok) { toast(r.error || 'No se pudo enviar'); return }
        var join = el('a', '', 'Unirme')
        join.href = r.link; join.target = '_blank'; join.rel = 'noopener'
        setTimeout(function () {
          dialog('Enlace enviado', (r.sent < r.total ? 'Enviado a ' + r.sent + ' de ' + r.total + '. ' : '') + r.link, [btn('', 'Cerrar', function () { hide() }), join])
        }, 80)
      })
      .catch(function () { sending = false; toast('Sin respuesta del panel (¿reiniciaste el servidor?)') })
  }
  function askSend(video, targets) {
    var to = targets.length ? 'por privado a ' + targets.length + (targets.length === 1 ? ' persona' : ' personas') : 'a este grupo'
    dialog(video ? '¿Iniciar videollamada?' : '¿Iniciar llamada?', 'Se enviará un enlace ' + to + '. Los teléfonos no van a sonar: cada uno se une desde el enlace.',
      [btn('', 'Cancelar', function () { hide() }), btn('', 'Enviar', function () { send(video, targets) })])
  }
  function askType() {
    dialog('Enviar enlace de llamada', 'Elegí el tipo de enlace para enviar a este grupo.',
      [btn('', 'Cancelar', function () { hide() }), btn('', 'Audio', function () { send(false, []) }), btn('', 'Video', function () { send(true, []) })])
  }

  // ───────── seleccionar personas ─────────
  var COLORS = [['#33291c', '#ffd279'], ['#341a2c', '#ff72a1'], ['#33241c', '#dfa585'], ['#103629', '#5fe0b3']]
  function phoneOf(p) {
    if (!String(p.phone).endsWith('@s.whatsapp.net')) return ''
    var n = p.phone.split('@')[0].split(':')[0]
    return window.PGPhoneFormat ? window.PGPhoneFormat(n) : '+' + n
  }
  function nameOf(p) { return p.name || phoneOf(p) || 'Participante' }
  function avatar(jid, color) {
    var a = el('div', 'av')
    a.innerHTML = svg(SOLID.person, 22, true)
    if (color) { a.style.background = color[0]; a.style.color = color[1] }
    fetch('/api/pfp/' + encodeURIComponent(jid)).then(function (r) { return r.json() }).then(function (r) {
      if (!r.url) return
      var img = el('img'); img.alt = ''; img.style.cssText = 'width:100%;height:100%;object-fit:cover'
      img.onload = function () { a.innerHTML = ''; a.appendChild(img) }
      img.src = r.url
    }).catch(function () {})
    return a
  }
  function openSelector() {
    var sheet = el('div'); sheet.id = 'pgSheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Seleccionar personas')
    var grip = el('div', 'grip'), head = el('div', 'row head'), list = el('div', 'list'), foot = el('div', 'foot')
    var audio = btn('', null), video = btn('', null)
    audio.innerHTML = svg(SOLID.phone, 18, true) + '<span>Audio</span>'
    video.innerHTML = svg(SOLID.video, 18, true) + '<span>Video</span>'
    foot.appendChild(audio); foot.appendChild(video)
    ;[grip, head, list, foot].forEach(function (x) { sheet.appendChild(x) })
    list.appendChild(el('div', 'row', 'Cargando…'))
    var picked = [], others = [], total = 0, subject = ($('chatName') || {}).textContent || 'Grupo'
    var groupAv = avatar(chatId)

    function draw() {
      var one = picked.length === 1 ? picked[0] : null
      var all = picked.length > 1 && picked.length === others.length
      head.innerHTML = ''
      head.appendChild(one ? avatar(one.id, one.color) : groupAv)
      var t = el('div', 'nm')
      t.appendChild(el('div', 'nm title', one ? phoneOf(one) || nameOf(one) : subject))
      t.appendChild(el('div', 'sub', !picked.length ? 'Seleccionar personas' : one ? '1 seleccionado' : all ? total + ' miembros' : picked.length + ' seleccionados'))
      head.appendChild(t)
      var down = btn('down', null, function () { hide() })
      down.setAttribute('aria-label', 'Cerrar')
      down.innerHTML = svg(LINE.down, 22)
      head.appendChild(down)
      audio.disabled = video.disabled = !picked.length
    }
    // Todos marcados = un solo mensaje al grupo; si no, por privado a cada uno.
    function go(isVideo) { askSend(isVideo, picked.length > 1 && picked.length === others.length ? [] : picked.map(function (p) { return p.id })) }
    audio.onclick = function () { go(false) }
    video.onclick = function () { go(true) }
    var startY = null
    grip.ontouchstart = head.ontouchstart = function (e) { startY = e.touches[0].clientY }
    grip.ontouchend = head.ontouchend = function (e) { if (startY != null && e.changedTouches[0].clientY - startY > 60) hide(); startY = null }
    draw()
    show(sheet)

    fetch('/api/group/' + encodeURIComponent(chatId)).then(function (r) { return r.json() }).then(function (g) {
      if (!g.ok) throw new Error()
      subject = g.subject || subject
      total = g.participants.length
      others = g.participants.filter(function (p) { return !p.isMe })
      list.innerHTML = ''
      others.forEach(function (p, i) {
        p.color = COLORS[i % COLORS.length]
        var row = btn('row', null)
        row.setAttribute('role', 'checkbox'); row.setAttribute('aria-checked', 'false')
        row.appendChild(avatar(p.id, p.color))
        row.appendChild(el('span', 'nm', nameOf(p)))
        var dot = el('span', 'dot'); dot.innerHTML = svg(LINE.check, 18)
        row.appendChild(dot)
        row.onclick = function () {
          var k = picked.indexOf(p)
          if (k < 0) picked.push(p); else picked.splice(k, 1)
          row.setAttribute('aria-checked', String(k < 0))
          draw()
        }
        list.appendChild(row)
      })
      draw()
    }).catch(function () { list.innerHTML = ''; list.appendChild(el('div', 'row', 'No se pudo cargar el grupo')) })
  }

  // ───────── cabecera: un solo botón (cámara + flecha) ─────────
  function mount() {
    var header = $('header')
    if (!header || $('pgCallBtn')) return
    closeMenu()
    var b = btn('', null)
    b.id = 'pgCallBtn'
    b.setAttribute('aria-label', 'Opciones de llamada')
    b.setAttribute('aria-haspopup', 'menu')
    b.setAttribute('aria-expanded', 'false')
    b.innerHTML = svg(LINE.video, 25) + svg(SOLID.caret, 20, true)
    header.insertBefore(b, header.querySelector('.wa-more'))
  }
  d.addEventListener('click', function (e) {
    var t = e.target
    if (!t || !t.closest) return
    if (t.closest('#pgCallBtn')) { if ($('pgCallMenu')) closeMenu(); else openMenu(); return }
    if (!t.closest('#pgCallMenu')) closeMenu()
  }, true)
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return
    if ($('pgCallMenu')) closeMenu(true); else if ($('pgLayer')) hide()
  })
  window.addEventListener('resize', place)
  window.addEventListener('popstate', function () { closeMenu(); if (pushed) hide(true) })
  ;['pagehide', 'hashchange'].forEach(function (n) { window.addEventListener(n, function () { closeMenu() }) })
  mount()
  if ($('header')) new MutationObserver(mount).observe($('header'), { childList: true })
  window.PGGroupCall = { close: closeMenu }
})()
