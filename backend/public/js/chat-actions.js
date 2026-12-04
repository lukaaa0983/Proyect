// Menú y selección de mensajes estilo WhatsApp (Android). Se carga DESPUÉS de chat.js y reutiliza sus funciones:
// setReply, editMsg, forwardMsg, togglePin, pinnedId, isStarred, memberDM, groupOnce, EMOJIS y el Map «selected».
// No toca nada de ViewOnce: ni buildMediaElement, ni isViewOnce, ni sus eventos en tiempo real.
;(function () {
  'use strict'
  if (typeof chatId === 'undefined' || typeof selected === 'undefined' || typeof socket === 'undefined') return
  var d = document
  var $ = function (id) { return d.getElementById(id) }
  var messagesEl = $('messages')
  if (!messagesEl) return
  var isGroup = chatId.endsWith('@g.us')

  // ───────── utilidades ─────────
  function add(el, c) {
    if (c == null || c === false) return
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x) }); return }
    if (typeof c === 'string' || typeof c === 'number') el.appendChild(d.createTextNode(String(c)))
    else el.appendChild(c)
  }
  function h(tag, props) {
    var el = d.createElement(tag)
    var p = props || {}
    Object.keys(p).forEach(function (k) {
      var v = p[k]
      if (v == null || v === false) return
      if (k === 'class') el.className = v
      else if (k === 'text') el.textContent = v
      else if (k === 'svg') el.innerHTML = v                // SOLO con los iconos fijos de ICON
      else if (k.slice(0, 2) === 'on') el[k] = v
      else el.setAttribute(k, v === true ? '' : v)
    })
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i])
    return el
  }
  var ICON = {
    back: '<path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" stroke="none"/>',
    reply: '<path d="M9 14 4 9l5-5M4 9h9a7 7 0 0 1 7 7v2"/>',
    forward: '<path d="m15 14 5-5-5-5M20 9h-9a7 7 0 0 0-7 7v2"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    starOn: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>',
    edit: '<path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19zM14.5 6.5l3 3"/>',
    dots: '<circle cx="12" cy="5" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.8" fill="currentColor" stroke="none"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    ticks: '<path d="m1.5 12.5 4 4L13 8M9.5 16.5 17 8M13 13l2.5 3.5L22.5 8"/>',
    person: '<circle cx="12" cy="9.5" r="3.3" fill="currentColor" stroke="none"/><path d="M5.5 19.5c0-3 2.8-4.7 6.5-4.7s6.5 1.7 6.5 4.7z" fill="currentColor" stroke="none"/>'
  }
  function svg(name, cls) {
    return h('span', { class: cls || 'pg-ic', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>' })
  }
  function toast(t) {
    var e = $('pgToast')
    if (!e) { e = d.createElement('div'); e.id = 'pgToast'; d.body.appendChild(e) }
    e.textContent = t
    e.style.display = 'block'
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { e.style.display = 'none' }, 2600)
  }
  var digits = function (j) { return String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '') }
  var phoneFmt = function (dd) {
    dd = String(dd || '').replace(/\D/g, '')
    if (!dd) return ''
    if (dd.indexOf('598') === 0 && dd.length === 11) return '+598 ' + dd.slice(3, 5) + ' ' + dd.slice(5, 8) + ' ' + dd.slice(8)
    return '+' + dd
  }
  function hhmm(ts) { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  function when(ts) {
    var t = new Date(ts), n = new Date()
    var same = t.getFullYear() === n.getFullYear() && t.getMonth() === n.getMonth() && t.getDate() === n.getDate()
    return (same ? 'Hoy' : t.toLocaleDateString([], { day: 'numeric', month: 'short' })) + ', ' + hhmm(ts)
  }
  // Localiza el contenedor de un mensaje: por data-msg-id y, si no existe, por la burbuja (b._m, que usa chat.js).
  function wrapOf(id) {
    var w = d.querySelector('[data-msg-id="' + id + '"]')
    if (w) return w
    var bs = messagesEl.querySelectorAll('.bubble')
    for (var i = 0; i < bs.length; i++) {
      if (bs[i]._m && keyOf(bs[i]._m) === id) {
        var n = bs[i]
        while (n && !(n.classList && n.classList.contains('msg-wrap'))) n = n.parentElement
        return n || bs[i]
      }
    }
    return null
  }
  function keyOf(m) { return m && m.waMessageKey && m.waMessageKey.id }
  function list() { return Array.from(selected.values()).sort(function (a, b) { return (a.timestamp || 0) - (b.timestamp || 0) }) }

  // ───────── estilos ─────────
  var CSS =
    '.msg-wrap.pg-sel{background:rgba(0,168,132,.26);box-shadow:-100vw 0 0 rgba(0,168,132,.26),100vw 0 0 rgba(0,168,132,.26)}' +
    '#pgBar{position:fixed;top:0;left:0;right:0;height:54px;background:#0b1014;border-bottom:1px solid #23282c;z-index:970;display:flex;align-items:center}' +
    '#pgBar .pg-b{width:48px;height:54px;flex:0 0 48px;border:0;background:transparent;color:#f8f9fd;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}' +
    '#pgBar .pg-b .pg-ic svg{width:24px;height:24px;display:block}' +
    '#pgBar .pg-b.on{background:#1f2326;border-radius:50%;width:44px;height:44px;flex-basis:44px;margin:5px 2px 5px 2px}' +
    '#pgBar .pg-n{flex:1;margin-left:12px;font-size:22px;color:#f8f9fd}' +
    '#pgMenu{position:fixed;top:56px;right:12px;min-width:196px;max-width:calc(100vw - 24px);background:#1f272a;border-radius:16px;padding:10px 0;z-index:975;box-shadow:0 6px 24px rgba(0,0,0,.5)}' +
    '#pgMenu .pg-mi{height:48px;padding:0 16px;display:flex;align-items:center;font-size:18px;color:#e9edef;cursor:pointer;white-space:nowrap}' +
    '#pgMenu .pg-mi:active{background:#2a3338}' +
    '#pgReact{position:fixed;z-index:960;display:flex;align-items:center;height:46px;padding:0 4px;background:#1f272a;border-radius:23px;box-shadow:0 4px 18px rgba(0,0,0,.5)}' +
    '#pgReact .e{font-size:26px;width:44px;height:46px;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '#pgReact .e.mine{background:rgba(255,255,255,.14);border-radius:50%}' +
    '#pgReact .plus{width:34px;height:34px;border-radius:50%;background:#3b4448;color:#e9edef;display:flex;align-items:center;justify-content:center;margin:0 4px 0 2px;cursor:pointer}' +
    '#pgReact .plus .pg-ic svg{width:20px;height:20px}' +
    '#pgEditRx{position:fixed;z-index:960;height:38px;padding:0 16px 0 12px;display:flex;align-items:center;gap:8px;background:#0c3b2e;border-radius:19px;font-size:16px;color:#f8f9fd;cursor:pointer}' +
    '#pgEditRx .pg-ic svg{width:18px;height:18px;color:#00d4a5}' +
    '.pg-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:990;display:flex;align-items:center;justify-content:center;padding:24px}' +
    '.pg-ov.bottom{align-items:flex-end;padding:0}' +
    '.pg-dlg{background:#1f272a;border-radius:24px;padding:24px 24px 14px;width:100%;max-width:340px;color:#e9edef}' +
    '.pg-dlg .t{font-size:18px;margin-bottom:18px}' +
    '.pg-dlg .bt{display:block;width:100%;text-align:right;padding:12px 4px;border:0;background:transparent;color:#00d4a5;font-size:16px;cursor:pointer}' +
    '.pg-sheet{background:#1f272a;width:100%;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:80dvh;overflow:auto;color:#e9edef}' +
    '.pg-grid{display:grid;grid-template-columns:repeat(8,1fr);font-size:26px;text-align:center}' +
    '.pg-grid span{padding:6px 0;cursor:pointer}' +
    '.pg-slots{display:flex;justify-content:space-around;padding:8px 0 14px}' +
    '.pg-slots span{font-size:28px;width:46px;height:46px;display:flex;align-items:center;justify-content:center;border-radius:50%;cursor:pointer}' +
    '.pg-slots span.act{background:#0c3b2e;outline:2px solid #00a884}' +
    '.pg-acts{display:flex;justify-content:flex-end;gap:12px;margin-top:12px}' +
    '.pg-acts .bt{padding:10px 18px;border:0;border-radius:18px;background:transparent;color:#00d4a5;font-size:15px;cursor:pointer}' +
    '#pgInfo{position:fixed;inset:0;z-index:980;background:#0b1014;display:flex;flex-direction:column;color:#e9edef}' +
    '#pgInfo .hd{height:54px;display:flex;align-items:center;border-bottom:1px solid #23282c;flex:0 0 54px}' +
    '#pgInfo .hd .pg-b{width:48px;height:54px;border:0;background:transparent;color:#f8f9fd;display:flex;align-items:center;justify-content:center;padding:0}' +
    '#pgInfo .hd .pg-b .pg-ic svg{width:24px;height:24px}' +
    '#pgInfo .hd .tt{font-size:20px;margin-left:8px}' +
    '#pgInfo .bd{flex:1;overflow:auto;padding-bottom:calc(24px + env(safe-area-inset-bottom))}' +
    '#pgInfo .pv{padding:18px 16px;background:#0b141a}' +
    '#pgInfo .ib{margin-left:auto;width:fit-content;max-width:82%;background:#005c4b;border-radius:12px 12px 4px 12px;padding:7px 10px 5px;font-size:15.5px;line-height:1.38;overflow-wrap:anywhere;white-space:pre-wrap}' +
    '#pgInfo .ib.rc{margin-left:0;margin-right:auto;background:#202c33;border-radius:12px 12px 12px 4px}' +
    '#pgInfo .ib .mt{font-size:11px;text-align:right;color:rgba(233,237,239,.6);margin-top:2px}' +
    '#pgInfo .sec{padding:16px 20px 6px;color:#8696a0;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '#pgInfo .sec .ic{display:flex;align-items:center;gap:10px}' +
    '#pgInfo .sec .pg-ic svg{width:22px;height:22px}' +
    '#pgInfo .rw{display:flex;align-items:center;gap:14px;padding:9px 20px}' +
    '#pgInfo .rw .av{width:40px;height:40px;border-radius:50%;background:#2d2c53;color:#a892ff;flex:0 0 40px;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '#pgInfo .rw .av .pg-ic svg{width:34px;height:34px}' +
    '#pgInfo .rw .nm{flex:1;min-width:0;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#pgInfo .rw .sb{font-size:13px;color:#8696a0}' +
    '#pgInfo .rw .tm{font-size:13px;color:#8696a0;white-space:nowrap}' +
    '#pgInfo .note{margin:14px 20px 0;padding:12px 14px;background:#111b21;border-radius:12px;color:#aebac1;font-size:13.5px;line-height:1.4}' +
    '#pgInfo .rd{color:#53bdeb}'
  var st = d.createElement('style')
  st.id = 'pg-actions-css'
  st.textContent = CSS
  d.head.appendChild(st)

  // ───────── reacciones rápidas (editables, se guardan en el navegador) ─────────
  var DEFAULT_RX = ['👍', '❤️', '😂', '😮', '😢', '🙏']
  function quick() {
    try {
      var q = JSON.parse(localStorage.getItem('quickReacts') || 'null')
      if (Array.isArray(q) && q.length === 6 && q.every(function (x) { return typeof x === 'string' && x })) return q
    } catch (e) {}
    return DEFAULT_RX.slice()
  }

  // ───────── estado de la selección ─────────
  var pushed = false, menuOpen = false, infoOpen = false, ignorePop = 0

  // Los retrocesos que provoca este script se ignoran en popstate; solo cuentan los del usuario (botón Atrás).
  function leaveHistory(fromPop) {
    if (fromPop) { pushed = false; return }
    if (pushed) { pushed = false; ignorePop++; try { history.back() } catch (e) { ignorePop-- } }
  }
  function enterHistory() {
    if (pushed) return
    try { history.pushState({ pg: 1 }, ''); pushed = true } catch (e) {}
  }

  function stars() { try { return JSON.parse(localStorage.getItem('star:' + chatId) || '[]') } catch (e) { return [] } }
  function toggleStar(ms) {
    var ids = ms.map(keyOf).filter(Boolean), s = stars()
    var all = ids.every(function (i) { return s.indexOf(i) >= 0 })
    s = all ? s.filter(function (i) { return ids.indexOf(i) < 0 }) : Array.from(new Set(s.concat(ids)))
    localStorage.setItem('star:' + chatId, JSON.stringify(s))
    ids.forEach(function (i) {
      var w = wrapOf(i), t = w && w.querySelector('.msg-time')
      if (!t) return
      var has = t.firstChild && t.firstChild.nodeValue === '⭐ '
      if (all && has) t.firstChild.remove()
      if (!all && !has) t.insertBefore(d.createTextNode('⭐ '), t.firstChild)
    })
    toast(all ? 'Quitado de destacados' : 'Mensaje destacado')
    window.endSelect()
  }
  function copyText(ms) {
    var t = ms.length === 1 ? (ms[0].content || '') : ms.map(function (m) { return '[' + hhmm(m.timestamp) + '] ' + (m.fromMe ? 'Tú' : (m.senderName || '')) + ': ' + (m.content || '') }).join('\n')
    var done = function () { toast(ms.length === 1 ? 'Mensaje copiado' : 'Mensajes copiados') }
    var fail = function () { toast('No se pudo copiar') }
    try { navigator.clipboard.writeText(t).then(done, fail) } catch (e) { fail() }
    window.endSelect()
  }

  // ───────── diálogos ─────────
  function overlay(bottom) { var o = h('div', { class: 'pg-ov' + (bottom ? ' bottom' : '') }); d.body.appendChild(o); return o }

  function deleteDialog(ms) {
    var allOwn = ms.every(function (m) { return m.fromMe && !m.revoked })
    var o = overlay(false)
    var close = function () { o.remove() }
    var go = function (everyone) { close(); ms.forEach(function (m) { socket.emit('delete_message', { chatId: chatId, key: m.waMessageKey, everyone: everyone }) }); window.endSelect() }
    o.onclick = function (e) { if (e.target === o) close() }
    o.appendChild(h('div', { class: 'pg-dlg', role: 'dialog' },
      h('div', { class: 't', text: ms.length === 1 ? '¿Eliminar mensaje?' : '¿Eliminar ' + ms.length + ' mensajes?' }),
      allOwn ? h('button', { class: 'bt', type: 'button', text: 'Eliminar para todos', onclick: function () { go(true) } }) : null,
      h('button', { class: 'bt', type: 'button', text: 'Eliminar para mí', onclick: function () { go(false) } }),
      h('button', { class: 'bt', type: 'button', text: 'Cancelar', onclick: close })))
  }

  function emojiGrid(onPick) {
    var g = h('div', { class: 'pg-grid' })
    ;(typeof EMOJIS !== 'undefined' ? EMOJIS : DEFAULT_RX).forEach(function (e) { g.appendChild(h('span', { text: e, onclick: function () { onPick(e) } })) })
    return g
  }
  function emojiSheet(onPick) {
    var o = overlay(true)
    o.onclick = function (e) { if (e.target === o) o.remove() }
    o.appendChild(h('div', { class: 'pg-sheet', role: 'dialog' }, emojiGrid(function (e) { o.remove(); onPick(e) })))
  }
  function editReactions() {
    var slots = quick(), act = 0
    var o = overlay(true)
    var body = h('div')
    var draw = function () {
      body.innerHTML = ''
      body.appendChild(h('div', { class: 'pg-slots' }, slots.map(function (e, i) {
        return h('span', { class: i === act ? 'act' : '', text: e, onclick: function () { act = i; draw() } })
      })))
      body.appendChild(emojiGrid(function (e) { slots[act] = e; act = (act + 1) % 6; draw() }))
    }
    o.onclick = function (e) { if (e.target === o) o.remove() }
    o.appendChild(h('div', { class: 'pg-sheet', role: 'dialog' },
      h('div', { style: 'font-size:17px;margin-bottom:6px', text: 'Editar reacciones' }),
      h('div', { style: 'font-size:13px;color:#8696a0', text: 'Toca una posición y elige el emoji que quieras usar.' }),
      body,
      h('div', { class: 'pg-acts' },
        h('button', { class: 'bt', type: 'button', text: 'Restablecer', onclick: function () { slots = DEFAULT_RX.slice(); act = 0; draw() } }),
        h('button', { class: 'bt', type: 'button', text: 'Guardar', onclick: function () { localStorage.setItem('quickReacts', JSON.stringify(slots)); o.remove(); renderReact() } }))))
    draw()
  }

  // ───────── barra superior, menú ⋮ y bandeja de reacciones ─────────
  function actionsFor(ms) {
    var one = ms.length === 1 ? ms[0] : null
    var canEdit = !!(one && one.fromMe && one.type === 'text' && one.content && !one.revoked)
    var starred = ms.every(function (m) { return typeof isStarred === 'function' && isStarred(m) })
    var bar = []
    if (one) bar.push(['reply', 'Responder', function () { window.endSelect(); setReply(one) }])
    if (canEdit) bar.push(['edit', 'Editar', function () { window.endSelect(); editMsg(one) }])
    else bar.push([starred ? 'starOn' : 'star', starred ? 'Quitar destacado' : 'Destacar', function () { toggleStar(ms) }])
    bar.push(['trash', 'Eliminar', function () { deleteDialog(ms) }])
    bar.push(['forward', 'Reenviar', function () { var l = ms.slice(); window.endSelect(); forwardMsg(l.length === 1 ? l[0] : l) }])
    var menu = []
    if (canEdit) menu.push([starred ? 'Quitar destacado' : 'Destacar', function () { toggleStar(ms) }])
    if (one) menu.push(['Info.', function () { clearSel(); openInfo(one) }])
    if (ms.every(function (m) { return !!m.content })) menu.push(['Copiar', function () { copyText(ms) }])
    if (one && one.waMessageKey) menu.push([typeof pinnedId === 'function' && pinnedId() === one.waMessageKey.id ? 'Desfijar' : 'Fijar', function () { window.endSelect(); togglePin(one) }])
    if (one && isGroup && !one.fromMe) menu.push(['Responder en privado', function () { window.endSelect(); memberDM(one) }])
    return { bar: bar, menu: menu, one: one }
  }

  function closeMenu() { var m = $('pgMenu'); if (m) m.remove(); menuOpen = false; var b = $('pgBar'); if (b) { var on = b.querySelector('.pg-b.on'); if (on) on.className = 'pg-b' } }

  function renderBar() {
    var ms = list(), old = $('pgBar')
    if (!ms.length) { if (old) old.remove(); closeMenu(); return }
    if (old) old.remove()
    var a = actionsFor(ms)
    var bar = h('div', { id: 'pgBar' },
      h('button', { class: 'pg-b', type: 'button', 'aria-label': 'Salir de la selección', onclick: function () { window.endSelect() } }, svg('back')),
      h('div', { class: 'pg-n', text: String(ms.length) }),
      a.bar.map(function (x) { return h('button', { class: 'pg-b', type: 'button', 'aria-label': x[1], onclick: x[2] }, svg(x[0])) }),
      a.menu.length ? h('button', { class: 'pg-b' + (menuOpen ? ' on' : ''), type: 'button', 'aria-label': 'Más opciones', onclick: function (e) { if (e && e.stopPropagation) e.stopPropagation(); toggleMenu() } }, svg('dots')) : null)
    d.body.appendChild(bar)
    if (menuOpen) drawMenu(a.menu)
  }
  function drawMenu(items) {
    var m = $('pgMenu'); if (m) m.remove()
    m = h('div', { id: 'pgMenu', role: 'menu' }, items.map(function (it) { return h('div', { class: 'pg-mi', role: 'menuitem', text: it[0], onclick: function () { closeMenu(); it[1]() } }) }))
    d.body.appendChild(m)
  }
  function toggleMenu() {
    if (menuOpen) { closeMenu(); renderBar(); return }
    menuOpen = true
    renderBar()
    setTimeout(function () {
      d.addEventListener('click', function once() { d.removeEventListener('click', once); if (menuOpen) { closeMenu(); renderBar() } })
    }, 0)
  }

  function renderReact() {
    var a = $('pgReact'), b = $('pgEditRx')
    if (a) a.remove()
    if (b) b.remove()
    var ms = list()
    if (ms.length !== 1 || !ms[0].waMessageKey) return
    var m = ms[0], w = wrapOf(keyOf(m))
    var mine = m.reactions && m.reactions.me
    var bar = h('div', { id: 'pgReact', role: 'toolbar', 'aria-label': 'Reacciones' },
      quick().map(function (e) {
        return h('span', { class: 'e' + (mine === e ? ' mine' : ''), role: 'button', text: e, onclick: function () { socket.emit('react', { chatId: chatId, key: m.waMessageKey, emoji: mine === e ? '' : e }); window.endSelect() } })
      }),
      h('span', { class: 'plus', role: 'button', 'aria-label': 'Más reacciones', onclick: function () { emojiSheet(function (e) { socket.emit('react', { chatId: chatId, key: m.waMessageKey, emoji: mine === e ? '' : e }); window.endSelect() }) } }, svg('plus')))
    var edit = h('div', { id: 'pgEditRx', role: 'button', onclick: function () { editReactions() } }, svg('star'), 'Editar reacciones')
    d.body.appendChild(bar)
    d.body.appendChild(edit)
    place(w, bar, edit)
  }
  function place(w, bar, edit) {
    var bub = w && (w.querySelector('.bubble') || w)
    var r = bub && bub.getBoundingClientRect ? bub.getBoundingClientRect() : { top: 200, bottom: 260, left: 16, right: 300 }
    var vw = window.innerWidth || 392, bw = bar.offsetWidth || 330
    var sent = w && w.classList && w.classList.contains('sent')
    var left = Math.max(8, Math.min(vw - 8 - bw, sent ? r.right - bw : r.left))
    var above = r.top - 46 - 8 >= 66
    var top = above ? r.top - 46 - 8 : r.bottom + 8
    bar.style.left = left + 'px'; bar.style.top = top + 'px'
    edit.style.left = left + 'px'; edit.style.top = (above ? top - 38 - 6 : top + 46 + 6) + 'px'
  }
  messagesEl.addEventListener('scroll', function () { if (selected.size === 1) renderReact() }, { passive: true })

  // ───────── funciones de chat.js que se sustituyen ─────────
  var legacyMenu = window.openMsgMenu      // hoja inferior original: solo para mensajes sin identificador
  window.toggleSel = function (m) {
    var k = keyOf(m)
    if (!k) return
    if (selected.has(k)) selected.delete(k); else selected.set(k, m)
    var w = wrapOf(k)
    if (w && w.classList) w.classList.toggle('pg-sel', selected.has(k))
    if (selected.size) enterHistory()
    refresh()
  }
  window.startSelect = function (m) { window.toggleSel(m) }
  // Vacía la selección SIN tocar el historial (se usa al pasar de la selección a la pantalla Info).
  function clearSel() {
    selected.forEach(function (m, k) { var w = wrapOf(k); if (w && w.classList) w.classList.remove('pg-sel') })
    selected.clear()
    menuOpen = false
    refresh()
  }
  window.endSelect = function (fromPop) {
    clearSel()
    leaveHistory(fromPop === true)
  }
  window.updateSelBar = function () { refresh() }
  window.openMsgMenu = function (m) {
    if (selected.size) return window.toggleSel(m)
    if (!keyOf(m)) return typeof legacyMenu === 'function' ? legacyMenu(m) : undefined
    window.startSelect(m)
    if (navigator.vibrate) navigator.vibrate(10)
  }
  function refresh() { renderBar(); renderReact() }

  window.addEventListener('popstate', function () {
    if (ignorePop > 0) { ignorePop--; return }
    if (infoOpen) { closeInfo(true); return }
    if (selected.size) window.endSelect(true)
    else pushed = false
  })

  // ───────── Info. del mensaje ─────────
  // Reúne SOLO lo que WhatsApp entregó (m.receipts, m.status). Lo que falta se indica; no se inventa.
  var ist = d.createElement('style')
  ist.id = 'pg-info-css'
  ist.textContent =
    '#pgInfo .card{margin:10px 12px 0;background:#111b21;border-radius:14px;padding:4px 0}' +
    '#pgInfo .sec{padding:16px 20px 6px;color:#e9edef;font-size:16px;font-weight:500;display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '#pgInfo .sec .ic{display:flex;align-items:center;gap:12px}#pgInfo .sec .cn{color:#8696a0;font-size:14px;font-weight:400}' +
    '#pgInfo .tk{display:flex;color:#8696a0}#pgInfo .tk.rd{color:#53bdeb}#pgInfo .tk .pg-ic svg{width:22px;height:22px}' +
    '#pgInfo .rw .av{background-size:cover;background-position:center}' +
    '#pgInfo .rw .nm .t2{font-size:13px;color:#8696a0;margin-top:1px}' +
    '#pgInfo .rw .tm.ap{font-style:italic}#pgInfo .rw.na{padding-left:54px}' +
    '#pgInfo .empty{padding:10px 20px;color:#8696a0;font-size:14.5px}'
  d.head.appendChild(ist)
  ICON.t1 = '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
  ICON.t2 = '<path d="M2.5 12.8l4.2 4.2L15 8.8"/><path d="M9 16.8l1.4 1.4L20 8.6"/>'
  ICON.mic = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'

  var joinsCache = {}, joinsBusy = false
  function getJoins() {
    var c = joinsCache[chatId]
    if (c && Date.now() - c.t < 30000) return c.v || {}
    if (!joinsBusy) {
      joinsBusy = true
      fetch('/api/receipts/joins/' + encodeURIComponent(chatId)).then(function (r) { return r.json() }).then(function (j) {
        joinsBusy = false; joinsCache[chatId] = { t: Date.now(), v: j && j.joins || {} }; redrawInfo()
      }).catch(function () { joinsBusy = false; joinsCache[chatId] = { t: Date.now(), v: null } })
    }
    return c && c.v || {}
  }
  function redrawInfo() {
    var cur = $('pgInfo')
    if (!cur || !openInfo._m) return
    var old = cur.children[1], top = old ? old.scrollTop : 0
    var nb = infoBody(openInfo._m, openInfo._g)
    cur.replaceChild(nb, old)
    nb.scrollTop = top
  }

  // Clasifica a los participantes del grupo con los recibos reales. Devuelve null si falta información para decidirlo.
  function buildInfo(m, group) {
    var rc = m.receipts || {}
    var out = { fromMe: !!m.fromMe, group: isGroup, read: [], delivered: [], played: [], pending: [], total: 0, hasReceipts: Object.keys(rc).length > 0, dm: null, approx: false }
    if (!m.fromMe) return out
    if (!isGroup) {
      var r = rc[chatId] || rc[Object.keys(rc)[0]] || {}, s = m.status
      var pick = function (real, seen, byStatus) {
        if (typeof real === 'number') return { t: real }
        if (real === true) { if (typeof seen === 'number') { out.approx = true; return { t: seen, approx: true } } return { t: true } }
        return byStatus ? { t: true } : null
      }
      out.dm = { read: pick(r.read, r.readSeen, s >= 4), delivered: pick(r.delivered, r.deliveredSeen, s >= 3), played: pick(r.played, r.playedSeen, s >= 5) }
      return out
    }
    var joins = getJoins()
    var parts = group && group.participants ? group.participants.filter(function (p) { return !p.isMe }) : null
    var byDigit = {}
    Object.keys(rc).forEach(function (k) { var dg = digits(k); if (dg) byDigit[dg] = rc[k] })
    var used = {}
    var ownDigits = {}
    if (group && group.participants) group.participants.forEach(function (p) {
      if (p.isMe) [p.id, p.phone].forEach(function (v) {
        var dg = digits(v)
        if (dg) ownDigits[dg] = true
      })
    })
    var add2 = function (item, r) {
      out.total++
      if (r && r.read) { item.t = r.read; out.read.push(item) } else if (r && r.delivered) { item.t = r.delivered; out.delivered.push(item) } else out.pending.push(item)
      if (r && r.played) out.played.push({ name: item.name, phone: item.phone, jid: item.jid, t: r.played })
    }
    if (parts) parts.forEach(function (p) {
      var ds = [digits(p.id), digits(p.phone)].filter(Boolean), r = null, i
      for (i = 0; i < ds.length; i++) if (byDigit[ds[i]]) { r = byDigit[ds[i]]; used[ds[i]] = true; break }
      // Quien entró al grupo DESPUÉS de enviar el mensaje no es «pendiente» (ni cuenta en el total), salvo que haya enviado recibo.
      var joined = 0; ds.forEach(function (x) { if (joins[x] && joins[x] > joined) joined = joins[x] })
      if (!r && joined && joined > (m.timestamp || 0)) return
      add2({ name: p.name || phoneFmt(digits(p.phone)) || 'Participante', phone: digits(p.phone), jid: p.id || (p.phone ? digits(p.phone) + '@s.whatsapp.net' : '') }, r)
    })
    Object.keys(byDigit).forEach(function (dg) { if (!used[dg] && !ownDigits[dg]) add2({ name: phoneFmt(dg), phone: dg, jid: dg + '@s.whatsapp.net' }, byDigit[dg]) })
    var cmp = function (a, b) { return (typeof b.t === 'number' ? b.t : -1) - (typeof a.t === 'number' ? a.t : -1) }
    out.read.sort(cmp); out.delivered.sort(cmp); out.played.sort(cmp)
    out.pendingKnown = !!parts
    return out
  }
  window.PGMsgInfo = { buildInfo: buildInfo }

  function typeLabel(m) {
    var t = { image: 'Foto', video: 'Video', audio: 'Audio', sticker: 'Sticker', document: 'Documento' }[m.type]
    return m.content || (t ? t : '(sin texto)')
  }
  function loadPfp(el, jid) {
    if (!jid) return
    var cache = {}; try { cache = JSON.parse(localStorage.getItem('pfpCache') || '{}') } catch (e) {}
    var set = function (u) { if (!u) return; var im = new Image(); im.onload = function () { el.innerHTML = ''; el.style.backgroundImage = 'url("' + u + '")' }; im.src = u }
    var c = cache[jid]
    if (c && c.url) set(c.url)
    if (c && Date.now() - c.t < 6 * 3600e3) return
    fetch('/api/pfp/' + encodeURIComponent(jid)).then(function (r) { return r.json() }).then(function (r) {
      cache[jid] = { url: r.url || '', t: Date.now() }; try { localStorage.setItem('pfpCache', JSON.stringify(cache)) } catch (e) {}
      set(r.url)
    }).catch(function () {})
  }
  function avatarRow(name, sub, time, jid, approx) {
    var av = null
    if (jid) { av = h('div', { class: 'av' }, svg('person')); loadPfp(av, jid) }
    return h('div', { class: 'rw' + (jid ? '' : ' na') }, av,
      h('div', { class: 'nm' }, h('div', { text: name }), sub ? h('div', { class: 't2', text: sub }) : null),
      time ? h('div', { class: 'tm' + (approx ? ' ap' : ''), text: time }) : null)
  }
  function section(icon, title, count, blue) {
    return h('div', { class: 'sec' }, h('div', { class: 'ic' }, h('span', { class: 'tk' + (blue ? ' rd' : '') }, svg(icon)), h('span', { text: title })), count != null ? h('span', { class: 'cn', text: String(count) }) : null)
  }
  function timeOf(t) { return typeof t === 'number' ? when(t) : '' }
  function statusText(m) { return m.status === 0 ? 'No se pudo enviar' : m.status === 1 ? 'Enviando…' : 'Enviado' }

  function infoBody(m, g) {
    var inf = buildInfo(m, g)
    var body = h('div', { class: 'bd' })
    add(body, h('div', { class: 'pv' }, h('div', { class: 'ib' + (m.fromMe ? '' : ' rc') }, h('div', { text: typeLabel(m) }), h('div', { class: 'mt', text: hhmm(m.timestamp) }))))
    var notes = []
    if (!m.fromMe) {
      add(body, section('t1', 'Recibido', null, false))
      add(body, avatarRow(when(m.timestamp), 'WhatsApp solo entrega recibos de tus mensajes enviados', '', null))
    } else {
      add(body, section(m.status === 0 ? 'back' : 't1', 'Enviado', null, false))
      add(body, avatarRow(when(m.timestamp), statusText(m), '', null))
      if (!isGroup) {
        var s = inf.dm
        var one = function (icon, title, v, blue, wait) {
          add(body, section(icon, title, null, blue))
          add(body, avatarRow(v ? (typeof v.t === 'number' ? (v.approx ? '≈ ' : '') + when(v.t) : 'Hora no informada por WhatsApp') : wait, '', ''))
        }
        one('t2', 'Leído', s.read, true, 'Todavía no leído')
        one('t2', 'Entregado', s.delivered, false, 'Todavía no entregado')
        if (s.played) one('mic', 'Reproducido', s.played, true)
        else if (m.type === 'audio') one('mic', 'Reproducido', null, true, 'Todavía no reproducido')
        if (inf.approx) notes.push('«≈» indica la hora en que el panel recibió el aviso: en chats individuales WhatsApp no informa la hora exacta del recibo.')
      } else {
        var age = Date.now() - (m.timestamp || 0)
        var rows = function (arr, sub) { return arr.map(function (it) { return avatarRow(it.name, sub ? sub(it) : '', timeOf(it.t), it.jid) }) }
        if (!inf.hasReceipts) {
          add(body, h('div', { class: 'note', text: age < 120000 ? 'Esperando recibos de WhatsApp…' : 'Información no disponible: WhatsApp no envió recibos de este mensaje al panel. Ocurre con mensajes anteriores a esta función, enviados desde el teléfono o con el panel apagado.' }))
        } else {
          var tot = inf.pendingKnown ? ' de ' + inf.total : ''
          add(body, section('t2', 'Leído por', inf.read.length + tot, true))
          add(body, inf.read.length ? rows(inf.read) : h('div', { class: 'empty', text: 'Nadie todavía' }))
          if (inf.played.length) { add(body, section('mic', 'Reproducido por', inf.played.length + tot, true)); add(body, rows(inf.played)) }
          add(body, section('t2', 'Entregado a', inf.delivered.length + tot, false))
          add(body, inf.delivered.length ? rows(inf.delivered) : h('div', { class: 'empty', text: 'Nadie más por ahora' }))
          if (inf.pendingKnown) {
            add(body, section('t1', 'Pendientes', inf.pending.length + tot, false))
            add(body, inf.pending.length ? rows(inf.pending, function () { return 'Sin recibo de WhatsApp' }) : h('div', { class: 'empty', text: 'Nadie' }))
          } else notes.push('No se pudo leer la lista de participantes del grupo: no es posible saber quién está pendiente, solo se muestran quienes enviaron recibo.')
          notes.push('Quienes desactivaron la confirmación de lectura aparecen en «Entregado a» aunque hayan visto el mensaje.')
          notes.push('Las personas que entraron al grupo después de enviar el mensaje no cuentan como pendientes (solo se conoce su ingreso si el bot estaba conectado).')
        }
      }
    }
    notes.forEach(function (t) { add(body, h('div', { class: 'note', text: t })) })
    return body
  }

  function openInfo(m) {
    var old = $('pgInfo'); if (old) old.remove()
    var hd = h('div', { class: 'hd' }, h('button', { class: 'pg-b', type: 'button', 'aria-label': 'Volver', onclick: function () { closeInfo(false) } }, svg('back')), h('div', { class: 'tt', text: 'Info. del mensaje' }))
    var root = h('div', { id: 'pgInfo', role: 'dialog' }, hd, h('div', { class: 'bd' }))
    d.body.appendChild(root)
    infoOpen = true
    enterHistory()   // reutiliza la entrada de historial de la selección si ya existe
    var fill = function (g) {
      var cur = $('pgInfo'); if (!cur) return
      var nb = infoBody(m, g)
      cur.replaceChild ? cur.replaceChild(nb, cur.children[1]) : (cur.children[1] = nb)
    }
    var gp = isGroup && typeof groupOnce === 'function' ? Promise.resolve(groupOnce()).catch(function () { return null }) : Promise.resolve(null)
    gp.then(fill)
    // recibos que lleguen con el panel abierto
    openInfo._m = m; openInfo._g = null; gp.then(function (g) { openInfo._g = g })
  }
  function closeInfo(fromPop) {
    var o = $('pgInfo'); if (o) o.remove()
    infoOpen = false
    openInfo._m = null
    leaveHistory(fromPop === true)
  }
  // Si llega un recibo nuevo mientras Info está abierta, se redibuja con los datos actualizados.
  socket.on('message_updated', function (p) {
    if (!infoOpen || !openInfo._m || !p || p.chatId !== chatId || !p.msg || keyOf(p.msg) !== keyOf(openInfo._m)) return
    Object.assign(openInfo._m, p.msg)
    redrawInfo()
  })
  window.msgInfo = openInfo
})()
