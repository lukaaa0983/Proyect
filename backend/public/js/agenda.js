// Agenda de contactos: importa los nombres de la app Contactos del teléfono para mostrarlos en el panel.
// Dos vías: el selector de contactos de Chrome (Android) o un archivo .vcf exportado. Todo con DOM + textContent.
(function () {
  'use strict'
  var d = document
  var app = d.getElementById('app')
  d.getElementById('title').textContent = 'Agenda de contactos'

  function add(el, c) {
    if (c == null || c === false) return
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x) }); return }
    if (typeof c === 'string' || typeof c === 'number') el.appendChild(d.createTextNode(String(c)))
    else el.appendChild(c)
  }
  function h(tag, props) {
    var el = d.createElement(tag), p = props || {}
    Object.keys(p).forEach(function (k) {
      var v = p[k]
      if (v == null || v === false) return
      if (k === 'class') el.className = v
      else if (k === 'text') el.textContent = v
      else if (k.slice(0, 2) === 'on') el[k] = v
      else el.setAttribute(k, v === true ? '' : v)
    })
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i])
    return el
  }
  function api(path, opts) {
    return fetch(path, opts).then(function (r) { return r.json() }).catch(function () { return { ok: false, error: 'No se pudo conectar con el panel' } })
  }
  var toastTimer
  function toast(t) {
    var e = d.getElementById('toast')
    e.textContent = t; e.style.display = 'block'
    clearTimeout(toastTimer)
    toastTimer = setTimeout(function () { e.style.display = 'none' }, 3200)
  }

  var state = { cc: '', total: 0, named: 0, busy: false, picking: false }
  var pickerOK = !!(navigator.contacts && typeof navigator.contacts.select === 'function' && window.ContactsManager)
  var ccInput = h('input', { class: 'inp', type: 'text', inputmode: 'numeric', placeholder: 'Ej.: 598', maxlength: '4', style: 'width:120px;margin:0' })
  var fileInput = h('input', { type: 'file', accept: '.vcf,text/vcard,text/x-vcard,text/directory', style: 'display:none' })
  var result = h('div')
  var status = h('div', { class: 'rs', text: 'Cargando…', style: 'padding:0 20px 8px' })
  var btnPick = null, btnFile = null

  function setBusy(b) {
    state.busy = b
    ;[btnPick, btnFile].forEach(function (x) { if (x) x.disabled = b })
  }
  function row(title, sub, onclick) {
    return h('button', { class: 'row', type: 'button', onclick: onclick },
      h('span', { class: 'rt' }, h('div', { class: 'rtt', text: title }), sub ? h('div', { class: 'rs', text: sub }) : null))
  }
  function show(lines, bad) {
    result.innerHTML = ''
    result.appendChild(h('div', { class: 'note', style: bad ? 'color:#ff8f8f' : '' }, lines.map(function (t) { return h('div', { text: t }) })))
  }
  function refreshStatus() {
    status.textContent = state.named + ' contactos con nombre guardado en el panel (de ' + state.total + ' conocidos).'
  }

  function send(body) {
    if (state.busy) return Promise.resolve()
    setBusy(true)
    body.cc = String(ccInput.value || '').replace(/\D/g, '')
    show(['Importando…'], false)
    return api('/api/contacts/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) {
        if (!r.ok) { show([r.error || 'No se pudo importar'], true); return }
        var lines = ['Importados ' + r.numbers + ' números de ' + r.contacts + ' contactos (código de país ' + r.cc + ').']
        if (r.skipped) lines.push('Omitidos ' + r.skipped + ': sin nombre o sin un teléfono válido.')
        show(lines, false)
        toast('Agenda importada')
        return Promise.all([api('/api/contacts/import-info'), api('/chats')]).then(function (x) {
          var info = x[0], chats = x[1] || {}
          if (info && info.ok) { state.total = info.total; state.named = info.named; refreshStatus() }
          var saved = 0
          Object.keys(chats).forEach(function (id) { if (chats[id] && chats[id].saved) saved++ })
          lines.push(saved + ' chats muestran ahora el nombre de tu agenda. Recarga la lista de chats para verlo.')
          show(lines, false)
        })
      })
      .then(function () { setBusy(false) }, function () { setBusy(false) })
  }

  function pick() {
    if (state.busy || state.picking) return          // el selector del teléfono solo puede abrirse una vez a la vez
    state.picking = true
    var p
    try { p = navigator.contacts.select(['name', 'tel'], { multiple: true }) } catch (e) { state.picking = false; show(['No se pudo abrir la agenda: ' + (e && e.message || e)], true); return }
    Promise.resolve(p).then(function (list) {
      state.picking = false
      if (!list || !list.length) { toast('No elegiste contactos'); return }
      return send({ contacts: list.map(function (c) { return { name: c.name, tel: c.tel } }) })
    }).catch(function (e) {
      state.picking = false
      if (e && e.name === 'AbortError') return
      show(['No se pudo abrir la agenda: ' + (e && e.message || e)], true)
    })
  }

  fileInput.onchange = function () {
    var f = fileInput.files && fileInput.files[0]
    if (!f) return
    if (f.size > 30 * 1024 * 1024) { show(['El archivo es demasiado grande (máximo 30 MB).'], true); return }
    var fr = new FileReader()
    fr.onload = function () { send({ vcf: String(fr.result || '') }) }
    fr.onerror = function () { show(['No se pudo leer el archivo.'], true) }
    fr.readAsText(f)
    fileInput.value = ''
  }

  btnPick = pickerOK ? row('Elegir contactos del teléfono', 'Abre tu agenda y elige los contactos (puedes seleccionarlos todos)', pick) : null
  btnFile = row('Importar archivo .vcf', 'Exporta tus contactos desde la app Contactos del teléfono (Importar/Exportar → Exportar a archivo .vcf) y elígelo aquí', function () { if (!state.busy) fileInput.click() })

  add(app, [
    h('div', { class: 'sec', text: 'Tu agenda del teléfono' }),
    h('div', { class: 'note', text: 'WhatsApp no tiene acceso a tus contactos, así que no puede enviar sus nombres al panel. Aquí puedes importarlos desde la app Contactos de tu teléfono. Se guardan solo en este servidor (bot/contactos.json); WhatsApp no recibe nada.' }),
    status,
    h('div', { class: 'sec', text: 'Código de país' }),
    h('div', { style: 'padding:0 20px 8px;display:flex;align-items:center;gap:12px' }, ccInput, h('div', { class: 'rs', text: 'Completa números locales como 092 771 455. Se propone el de tu número de WhatsApp.' })),
    h('div', { class: 'sec', text: 'Importar' }),
    btnPick,
    pickerOK ? null : h('div', { class: 'note', text: 'Este navegador no puede abrir la agenda directamente (solo Chrome en Android, desde localhost o https). Usa el archivo .vcf.' }),
    btnFile, fileInput, result,
    h('div', { class: 'note', text: 'Puedes importar de nuevo cuando quieras: los nombres se actualizan. Los contactos con el mismo número se sobrescriben con el último nombre importado.' })
  ])

  d.getElementById('back').onclick = function () { if (history.length > 1) history.back(); else location.href = '/settings.html' }

  api('/api/contacts/import-info').then(function (r) {
    if (r && r.ok) { state.cc = r.cc || ''; state.total = r.total; state.named = r.named; ccInput.value = state.cc; refreshStatus() }
    else status.textContent = 'No se pudo leer el estado de la agenda.'
  })
})()
