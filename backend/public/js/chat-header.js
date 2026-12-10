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
    return window.PGPhoneFormat ? window.PGPhoneFormat(d) : (String(d || '').replace(/\D/g, '') ? '+' + String(d).replace(/\D/g, '') : '')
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


  // GROUP_CALL_MENU_PG: menú de llamadas grupales estilo WhatsApp.
  if (isGroup) {
    var groupVideo = $('hdrVideo')
    var groupPhone = $('hdrCall')

    if (groupPhone) groupPhone.style.display = 'none'

    if (groupVideo) {
      var arrow = document.createElement('button')
      arrow.type = 'button'
      arrow.className = 'wa-group-call-arrow'
      arrow.setAttribute('aria-label', 'Opciones de llamada')
      arrow.innerHTML = '<svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg>'
      groupVideo.insertAdjacentElement('afterend', arrow)

      var css = document.createElement('style')
      css.id = 'group-call-menu-style'
      css.textContent = `
        .wa-group-call-arrow {
          width:28px;height:48px;padding:0;border:0;
          background:transparent;color:inherit;
          display:flex;align-items:center;justify-content:center;
        }
        .wa-group-call-arrow svg {
          width:19px;height:19px;fill:none;
          stroke:currentColor;stroke-width:2.5;
        }
        #groupCallMenu {
          position:fixed;top:150px;right:48px;
          width:min(300px,calc(100vw - 70px));
          background:#151a1e;color:#f1f3f4;
          z-index:99999;border-radius:6px;
          box-shadow:0 8px 28px #0009;overflow:hidden;
        }
        #groupCallMenu button {
          width:100%;min-height:70px;padding:14px 22px;
          display:flex;align-items:center;gap:24px;
          border:0;background:transparent;color:inherit;
          text-align:left;font:400 16px system-ui;
        }
        #groupCallMenu button:active {background:#263238}
        #groupCallMenu svg {
          width:27px;height:27px;flex:none;
          fill:none;stroke:#9aa4a9;stroke-width:1.8;
          stroke-linecap:round;stroke-linejoin:round;
        }
        #groupCallMenu .gcm-separator {
          height:1px;background:#292f33;
        }
      `
      document.head.appendChild(css)

      var groupMenu = null

      function closeGroupMenu() {
        if (groupMenu) groupMenu.remove()
        groupMenu = null
        document.removeEventListener('click', outsideGroupMenu)
        document.removeEventListener('keydown', escapeGroupMenu)
      }

      function outsideGroupMenu(e) {
        if (groupMenu && !groupMenu.contains(e.target) && e.target !== arrow) {
          closeGroupMenu()
        }
      }

      function escapeGroupMenu(e) {
        if (e.key === 'Escape') closeGroupMenu()
      }

      arrow.addEventListener('click', function(e) {
        e.stopPropagation()
        if (groupMenu) {
          closeGroupMenu()
          return
        }

        var menu = document.createElement('div')
        menu.id = 'groupCallMenu'

        var options = [
          ['<path d="M5 4h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 6c0-1 1-2 2-2z"/>', 'Llamada'],
          ['<rect x="2.5" y="5.5" width="13" height="13" rx="2.5"/><path d="m15.5 10.3 5.2-3v9.4l-5.2-3z"/>', 'Videollamada'],
          ['<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2"/><path d="m16 11 2 2 4-4"/>', 'Seleccionar personas'],
          ['<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>', 'Enviar enlace de llamada']
        ]

        options.forEach(function(item, i) {
          if (i === 2) {
            var separator = document.createElement('div')
            separator.className = 'gcm-separator'
            menu.appendChild(separator)
          }

          var button = document.createElement('button')
          button.type = 'button'
          button.innerHTML = '<svg viewBox="0 0 24 24">' + item[0] + '</svg>'
          var label = document.createElement('span')
          label.textContent = item[1]
          button.appendChild(label)

          button.addEventListener('click', function() {
            closeGroupMenu()
            toast('Esta función estará disponible cuando integremos las llamadas con Baileys.')
          })

          menu.appendChild(button)
        })

        menu.addEventListener('click', function(ev) {
          ev.stopPropagation()
        })

        document.body.appendChild(menu)
        groupMenu = menu

        setTimeout(function() {
          document.addEventListener('click', outsideGroupMenu)
          document.addEventListener('keydown', escapeGroupMenu)
        }, 0)
      })
    }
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
