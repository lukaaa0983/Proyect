// Cabecera del chat estilo WhatsApp. Se carga DESPUÉS de chat.js y activity.js y no modifica ninguno de los dos:
//  · avatar por defecto de WhatsApp cuando no hay foto
//  · número de teléfono con formato (el nombre/número ya llega resuelto desde el servidor)
//  · nunca muestra «WhatsApp» como subtítulo
//  · botones de llamada honestos (videollamada no disponible; la llamada abre el marcador del teléfono)
//  · menú de 3 puntos con acciones reales y «Silenciar» ligado a la misma clave que usan la lista y el perfil
;(function () {
  'use strict'
  if (typeof chatId === 'undefined') return
  var $ = function (id) { return document.getElementById(id) }
  var isGroup = chatId.endsWith('@g.us')
  // Misma regla de formato que names-api.js (servidor) y contact.html, para que se vea igual en todo el panel
  var digits = function (j) { return String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '') }
  var fmt = function (d) {
    d = String(d || '').replace(/\D/g, '')
    if (!d) return ''
    if (d.indexOf('598') === 0 && d.length === 11) return '+598 ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8)
    return '+' + d
  }
  var nameEl = $('chatName'), stEl = $('chatStatus'), av = $('avatar')
  if (!nameEl || !stEl || !av) return

  // ───────── aviso breve ─────────
  var toastTimer
  function toast(t) {
    var e = $('pgToast')
    if (!e) { e = document.createElement('div'); e.id = 'pgToast'; document.body.appendChild(e) }
    e.textContent = t
    e.style.display = 'block'
    clearTimeout(toastTimer)
    toastTimer = setTimeout(function () { e.style.display = 'none' }, 2800)
  }

  // ───────── avatar por defecto (silueta de WhatsApp: 30 % del círculo, centrada) ─────────
  var PERSON = '<svg viewBox="0 0 36 36" data-def="1" aria-hidden="true" fill="#a892ff"><circle cx="18" cy="15.3" r="2.75"/><path d="M12.5 23.5c0-2.6 2.3-4.2 5.5-4.2s5.5 1.6 5.5 4.2z"/></svg>'
  var GROUP = '<svg viewBox="0 0 36 36" data-def="1" aria-hidden="true" fill="#a892ff"><circle cx="14.6" cy="15" r="2.5" opacity=".7"/><path d="M9.6 23c0-2.3 2-3.8 5-3.8s5 1.5 5 3.8z" opacity=".7"/><circle cx="21.6" cy="15" r="2.7"/><path d="M16.2 23.5c0-2.5 2.4-4.1 5.4-4.1s5.4 1.6 5.4 4.1z"/></svg>'
  function hasPhoto() {
    return !!av.querySelector('img') || (!!av.style.backgroundImage && av.style.backgroundImage !== 'none')
  }
  function fixAvatar() {
    if (hasPhoto()) return
    if (av.querySelector('svg[data-def]')) return
    av.innerHTML = isGroup ? GROUP : PERSON      // chat.js escribe la inicial; se sustituye por la silueta
  }

  // ───────── nombre: números con formato; título de la pestaña ─────────
  var PHONE = /^\+?[\d\s().-]{7,}$/
  function fixName() {
    var t = nameEl.textContent || ''
    if (!isGroup && PHONE.test(t.trim())) {
      var f = fmt(t)
      if (f && f !== t) { nameEl.textContent = f; return }
    }
    if (t && t !== 'Cargando...' && document.title !== t) document.title = t
  }

  // ───────── subtítulo: nunca «WhatsApp» ─────────
  function fixStatus() { if (stEl.textContent === 'WhatsApp') stEl.textContent = '' }

  var opts = { childList: true, characterData: true, subtree: true }
  new MutationObserver(fixAvatar).observe(av, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] })
  new MutationObserver(fixName).observe(nameEl, opts)
  new MutationObserver(fixStatus).observe(stEl, opts)
  fixAvatar(); fixName(); fixStatus()

  // Teclado: Enter abre el perfil desde el avatar y desde el nombre
  ;[av, $('header-info')].forEach(function (el) {
    if (el) el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && typeof openChatProfile === 'function') openChatProfile() })
  })

  // ───────── llamadas ─────────
  // Baileys no permite iniciar llamadas de WhatsApp desde el panel, así que no se simulan.
  window.callPeer = async function (video) {
    if (video) { toast('Las videollamadas de WhatsApp no se pueden iniciar desde el panel.'); return }
    var pn = ''
    if (chatId.endsWith('@s.whatsapp.net')) pn = digits(chatId)
    else if (chatId.endsWith('@lid')) {
      try { pn = String((await (await fetch('/api/pn/' + encodeURIComponent(chatId))).json()).pn || '').replace(/\D/g, '') } catch (e) {}
    }
    if (!pn) { toast('No tengo el número de este contacto'); return }
    waSheet('Llamar a ' + fmt(pn), [
      ['Llamar por teléfono (llamada normal, no de WhatsApp)', function () { location.href = 'tel:+' + pn }],
      ['Cancelar']
    ])
  }

  // ───────── silenciar: misma clave que la lista de chats y el perfil (chatState) ─────────
  function readCS() { try { return JSON.parse(localStorage.getItem('chatState') || '{}') || {} } catch (e) { return {} } }
  function isMuted() { var s = readCS()[chatId]; return !!(s && s.muted) }
  function setMute(on, until) {
    var all = readCS(), s = all[chatId] || { unread: 0, favorite: false, archived: false }
    s.muted = on; s.mutedUntil = on ? until : 0
    all[chatId] = s
    localStorage.setItem('chatState', JSON.stringify(all))
    toast(on ? 'Notificaciones silenciadas' : 'Notificaciones activadas')
  }
  function muteFlow() {
    if (isMuted()) { setMute(false, 0); return }
    waSheet('Silenciar notificaciones', [
      ['8 horas', function () { setMute(true, Date.now() + 8 * 3600e3) }],
      ['1 semana', function () { setMute(true, Date.now() + 7 * 86400e3) }],
      ['Siempre', function () { setMute(true, 0) }]
    ])
  }

  // ───────── menú de 3 puntos ─────────
  window.toggleChatMenu = function (e) {
    if (e) e.stopPropagation()
    var m = $('cmenu')
    if (m) { m.remove(); return }
    var items = [
      [isGroup ? 'Info. del grupo' : 'Ver contacto', function () { openChatProfile() }],
      ['Buscar', function () { if (window.openChatSearch) window.openChatSearch() }],
      ['Archivos, enlaces y docs.', function () { location.href = '/group.html?id=' + encodeURIComponent(chatId) + '&tab=1' }],
      [isMuted() ? 'Dejar de silenciar' : 'Silenciar notificaciones', muteFlow],
      ['Mensajes temporales', function () { ephemeralSheet() }],
      ['Fondo de pantalla', function () { location.href = '/settings.html#/chats' }],
      ['Nuevo grupo', function () { newGroupFlow() }],
      ['Más  ▸', function () { moreSheet() }]
    ]
    m = document.createElement('div')
    m.id = 'cmenu'
    items.forEach(function (it) {
      var d = document.createElement('div')
      d.className = 'cm-item'
      d.textContent = it[0]
      d.onclick = function () { m.remove(); it[1]() }
      m.appendChild(d)
    })
    document.body.appendChild(m)
    setTimeout(function () {
      document.addEventListener('click', function h() {
        var x = $('cmenu'); if (x) x.remove()
        document.removeEventListener('click', h)
      })
    }, 0)
  }
})()
