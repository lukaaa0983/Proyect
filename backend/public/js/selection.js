// Modo de selección de chats estilo WhatsApp (barra superior, menú ⋮, acciones, iconos SVG)
;(function () {
  'use strict'
  if (window.__wsel || typeof selChats === 'undefined' || typeof getState !== 'function') return
  window.__wsel = true
  const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e }
  const S = (p, w, sw, fill) => '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="' + (fill ? 'none' : 'currentColor') + '" stroke-width="' + (sw || 1.9) + '" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'
  // Un único juego de iconos de trazo (mismo grosor y proporciones)
  const G = {
    back: '<path d="M20 12H5M11 5l-7 7 7 7"/>',
    pin: '<path d="M9 3.5h6M10 3.5l-.6 6.2L6.5 13h11l-2.9-3.3-.6-6.2M12 13v7.5"/>',
    pinOff: '<path d="M9 3.5h6M10 3.5l-.6 6.2L6.5 13h11l-2.9-3.3-.6-6.2M12 13v7.5"/><path d="M4 4l16 16"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.6 2H4.4z"/><path d="M10 21.2a2.2 2.2 0 0 0 4 0"/>',
    bellOff: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.6 2H4.4z"/><path d="M10 21.2a2.2 2.2 0 0 0 4 0"/><path d="M3.5 3.5l17 17"/>',
    archive: '<rect x="3" y="4" width="18" height="4.5" rx="1.2"/><path d="M5 8.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5"/><path d="M9 14l3 3 3-3M12 11v6"/>',
    unarchive: '<rect x="3" y="4" width="18" height="4.5" rx="1.2"/><path d="M5 8.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5"/><path d="M9 14l3-3 3 3M12 11v6"/>',
    block: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>'
  }
  const IC = k => S(G[k])
  const DOTS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>'

  const css = $('style'); css.id = 'ws-style'
  css.textContent = `
.ws-bar{position:fixed;top:0;left:0;right:0;z-index:980;display:flex;align-items:center;padding:0 6px 0 4px;background:#141b20;color:#e9edef;font-family:Roboto,system-ui,sans-serif;box-sizing:border-box;animation:wsIn .16s ease-out}
@keyframes wsIn{from{transform:translateY(-10px);opacity:0}to{transform:none;opacity:1}}
.ws-ib{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#e9edef;flex-shrink:0;transition:background .12s}
.ws-ib:active{background:rgba(255,255,255,.12)}.ws-ib svg{display:block}
.ws-cnt{flex:1;font-size:21px;font-weight:500;padding-left:10px}.ws-cnt.bump{animation:wsBump .16s}
@keyframes wsBump{from{transform:scale(1.25)}to{transform:none}}
.chat-item.ws-sel{background:#12261f !important}
.chat-item .avatar{position:relative}
.ws-chk{position:absolute;right:0;bottom:0;width:21px;height:21px;border-radius:50%;background:#21c063;color:#0b1014;border:2px solid #0b1014;display:flex;align-items:center;justify-content:center;animation:wsPop .14s ease-out}
@keyframes wsPop{from{transform:scale(.3)}to{transform:none}}
.ws-flags{display:flex;align-items:center;gap:6px;color:#8d979e;margin-left:8px;flex-shrink:0}
.ws-dot{width:12px;height:12px;border-radius:50%;background:#21c063}
.ws-clear{position:fixed;inset:0;z-index:990;background:transparent}
.ws-menu{position:absolute;right:8px;background:#171d21;border-radius:18px;min-width:245px;max-width:calc(100vw - 16px);padding:8px 0;box-shadow:0 8px 28px rgba(0,0,0,.65);transform-origin:top right;animation:wsMenu .13s ease-out;font-family:Roboto,system-ui,sans-serif}
@keyframes wsMenu{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}
.ws-mi{padding:0 24px;height:50px;display:flex;align-items:center;font-size:17.5px;color:#e9edef;cursor:pointer;white-space:nowrap}.ws-mi:active{background:#1f272c}
.ws-dim{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:24px;font-family:Roboto,system-ui,sans-serif;color:#e9edef;animation:wsFade .14s}
.ws-dim.end{align-items:flex-end;padding:0}@keyframes wsFade{from{opacity:0}to{opacity:1}}
.ws-dlg{background:#1d2226;border-radius:26px;padding:24px 24px 12px;max-width:340px;width:100%}
.ws-dlg h3{margin:0 0 10px;font-size:21px;font-weight:500}.ws-dlg p{margin:0 0 14px;font-size:16.5px;line-height:1.45;color:#c4cbd0;white-space:pre-line}
.ws-bt{display:flex;justify-content:flex-end;gap:22px;flex-wrap:wrap}.ws-bt span{color:#21c063;font-weight:500;font-size:16px;padding:10px 4px;cursor:pointer}.ws-bt span.red{color:#f0536a}
.ws-rad{display:flex;align-items:center;gap:18px;padding:13px 0;font-size:18px;cursor:pointer}
.ws-rad i{width:22px;height:22px;border-radius:50%;border:2px solid #8d979e;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.ws-rad.on i{border-color:#21c063}.ws-rad.on i:after{content:"";width:12px;height:12px;border-radius:50%;background:#21c063}
.ws-in{width:100%;box-sizing:border-box;background:transparent;border:0;border-bottom:2px solid #21c063;outline:0;color:#e9edef;font-size:18px;padding:8px 2px;margin:4px 0 16px;caret-color:#21c063}
.ws-sheet{background:#1b2227;border-radius:24px 24px 0 0;width:100%;padding:8px 0 calc(14px + env(safe-area-inset-bottom));max-height:78dvh;overflow-y:auto;animation:wsUp .18s ease-out}
@keyframes wsUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
.ws-st{padding:16px 22px 8px;font-size:19px;font-weight:500}
.ws-row{display:flex;gap:18px;align-items:center;padding:13px 22px;cursor:pointer;font-size:17.5px}.ws-row:active{background:#222b31}
.ws-row .i{color:#aab3b9;width:26px;display:flex;justify-content:center}.ws-row .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ws-cb{width:24px;height:24px;border-radius:6px;border:2px solid #8d979e;display:flex;align-items:center;justify-content:center;color:#0b1014;flex-shrink:0}.ws-cb.on{background:#21c063;border-color:#21c063}.ws-cb.half{background:#21c063;border-color:#21c063}
.ws-note{padding:8px 22px 6px;font-size:13px;color:#8d979e;line-height:1.45}
.ws-toast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(32,42,49,.97);color:#e9edef;padding:11px 20px;border-radius:22px;font-size:14.5px;z-index:3000;max-width:86vw;text-align:center;pointer-events:none;font-family:Roboto,system-ui,sans-serif;animation:wsFade .14s}`
  document.head.appendChild(css)

  // ---------- componentes propios (nada de alert/confirm/prompt) ----------
  let tT
  const toast = t => { document.querySelectorAll('.ws-toast').forEach(x => x.remove()); const m = $('div', 'ws-toast'); m.textContent = t; document.body.appendChild(m); clearTimeout(tT); tT = setTimeout(() => m.remove(), 2400) }
  function dialog(title, msg, btns, body) {
    const d = $('div', 'ws-dim', '<div class="ws-dlg"><h3></h3><p></p><div class="ws-bt"></div></div>')
    const box = d.firstChild
    box.querySelector('h3').textContent = title || ''; if (!title) box.querySelector('h3').remove()
    box.querySelector('p').textContent = msg || ''; if (!msg) box.querySelector('p').remove()
    if (body) box.insertBefore(body, box.querySelector('.ws-bt'))
    btns.forEach(([l, f, red]) => { const s = $('span', red ? 'red' : ''); s.textContent = l; s.onclick = () => { if (f && f(d) === false) return; d.remove() }; box.querySelector('.ws-bt').appendChild(s) })
    d.onclick = e => { if (e.target === d) d.remove() }
    document.body.appendChild(d); return d
  }
  function sheet(title, build, note) {
    const d = $('div', 'ws-dim end', '<div class="ws-sheet"><div class="ws-st"></div><div class="rows"></div><div class="ws-note"></div></div>')
    d.querySelector('.ws-st').textContent = title
    if (note) d.querySelector('.ws-note').textContent = note; else d.querySelector('.ws-note').remove()
    d.onclick = e => { if (e.target === d) d.remove() }
    document.body.appendChild(d); build(d.querySelector('.rows'), d); return d
  }
  function dropMenu(anchor, rows) {
    document.querySelectorAll('.ws-clear').forEach(x => x.remove())
    const ov = $('div', 'ws-clear'), m = $('div', 'ws-menu')
    const r = anchor.getBoundingClientRect()
    m.style.top = Math.max(4, r.top + 2) + 'px'
    rows.forEach(([l, f]) => { const i = $('div', 'ws-mi'); i.textContent = l; i.onclick = () => { ov.remove(); f() }; m.appendChild(i) })
    ov.appendChild(m); ov.onclick = e => { if (e.target === ov) ov.remove() }
    document.body.appendChild(ov)
  }

  // ---------- estado y utilidades ----------
  const ids = () => [...selChats]
  const isGroup = id => id.endsWith('@g.us')
  const digits = j => String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '')
  const nameOf = id => { const c = allChats[id]; const n = c && c.name; return n && !n.includes('@') ? n : (isGroup(id) ? 'Grupo' : '+' + digits(id)) }
  let blocked = { jids: new Set(), nums: new Set() }
  const isBlocked = id => blocked.jids.has(id) || (id.endsWith('@s.whatsapp.net') && blocked.nums.has(digits(id)))
  const loadBlocked = () => fetch('/api/blocklist').then(r => r.json()).then(r => { if (r.ok) { blocked = { jids: new Set(r.jids || []), nums: new Set((r.numbers || []).filter(Boolean)) }; decorate() } }).catch(() => {})
  const legacyMute = (id, on) => { try { on ? localStorage.setItem('mute:' + id, '1') : localStorage.removeItem('mute:' + id) } catch (e) {} }
  const post = (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json())

  // ---------- navegación: el botón atrás de Android sale de la selección ----------
  let selHist = false
  window.addEventListener('popstate', () => { if (selChats.size) { selHist = false; selChats.clear(); renderSelBar(); renderChats() } })
  function exitSel() {
    selChats.clear(); renderSelBar(); renderChats()
    if (selHist) { selHist = false; history.back() }
  }
  clearSel = exitSel
  toggleChatSel = function (id) {
    if (selChats.has(id)) selChats.delete(id); else selChats.add(id)
    if (selChats.size && !selHist) { selHist = true; history.pushState({ wsel: 1 }, '') }
    if (!selChats.size && selHist) { selHist = false; history.back() }
    renderSelBar(); markSel()
  }
  selApply = function (fn) { selChats.forEach(id => fn(getState(id), id)); persistState(); exitSel() }
  markSel = function () {
    document.querySelectorAll('.chat-item').forEach(el => {
      const on = !!(el._cid && selChats.has(el._cid))
      el.classList.toggle('ws-sel', on)
      const av = el.querySelector('.avatar'); if (!av) return
      const b = av.querySelector('.ws-chk')
      if (on && !b) av.appendChild($('div', 'ws-chk', S(G.check, 13, 3.2)))
      if (!on && b) b.remove()
    })
  }

  // ---------- barra superior ----------
  renderSelBar = function () {
    let bar = document.getElementById('selbar2')
    if (!selChats.size) { if (bar) bar.remove(); return }
    const first = !bar
    if (!bar) { bar = $('div', 'ws-bar'); bar.id = 'selbar2'; document.body.appendChild(bar) }
    const hd = document.getElementById('topbar') || document.querySelector('header')
    bar.style.height = Math.max(56, hd ? hd.offsetHeight : 0) + 'px'
    bar.style.paddingTop = 'env(safe-area-inset-top)'
    const L = ids(), sts = L.map(getState)
    const allPinned = sts.every(s => s.pinned), allMuted = sts.every(s => s.muted), allArch = sts.every(s => s.archived)
    const old = bar.querySelector('.ws-cnt'), prev = old ? old.textContent : ''
    bar.innerHTML = ''
    const b = (svg, label, fn) => { const x = $('div', 'ws-ib', svg); x.setAttribute('aria-label', label); x.onclick = fn; return x }
    const cnt = $('div', 'ws-cnt'); cnt.textContent = L.length; if (!first && prev !== String(L.length)) cnt.classList.add('bump')
    const dots = b(DOTS, 'Más opciones', () => openMenu(dots))
    bar.append(
      b(IC('back'), 'Salir de la selección', exitSel), cnt,
      b(S(allPinned ? G.pinOff : G.pin), allPinned ? 'Desfijar chat' : 'Fijar chat', doPin),
      b(IC('trash'), 'Eliminar chat', doDelete),
      b(S(allMuted ? G.bell : G.bellOff), allMuted ? 'Activar notificaciones' : 'Silenciar', doMute),
      b(S(allArch ? G.unarchive : G.archive), allArch ? 'Desarchivar' : 'Archivar', doArchive),
      dots)
  }

  const done = msg => { selChats.clear(); renderSelBar(); persistState(); renderChats(); if (selHist) { selHist = false; history.back() } if (msg) toast(msg) }
  const each = fn => ids().forEach(id => fn(getState(id), id))

  function doPin() {
    const all = ids().every(i => getState(i).pinned)
    const others = Object.keys(chatState).filter(k => chatState[k].pinned && !selChats.has(k)).length
    const add = ids().filter(i => !getState(i).pinned).length
    if (!all && others + add > 3) return toast('Solo puedes fijar hasta 3 chats')
    each(s => { s.pinned = !all }); done(all ? 'Chat desfijado' : 'Chat fijado')
  }
  function doMute() {
    const all = ids().every(i => getState(i).muted)
    if (all) { each((s, id) => { s.muted = false; s.mutedUntil = 0; legacyMute(id, false) }); return done('Notificaciones activadas') }
    let sel = 8 * 3600e3
    const body = $('div'); const opts = [[8 * 3600e3, '8 horas'], [7 * 86400e3, '1 semana'], [0, 'Siempre']]
    const draw = () => { body.innerHTML = ''; opts.forEach(([v, l]) => { const r = $('div', 'ws-rad' + (v === sel ? ' on' : ''), '<i></i><span></span>'); r.lastChild.textContent = l; r.onclick = () => { sel = v; draw() }; body.appendChild(r) }) }
    draw()
    dialog('Silenciar notificaciones', 'Los chats silenciados no mostrarán insignias de color ni sonido.', [['Cancelar'], ['Aceptar', () => { each((s, id) => { s.muted = true; s.mutedUntil = sel ? Date.now() + sel : 0; legacyMute(id, true) }); done('Chat silenciado') }]], body)
  }
  function doArchive() {
    const all = ids().every(i => getState(i).archived)
    each(s => { s.archived = !all; if (!all) { s.favorite = false; s.pinned = false } }); done(all ? 'Chat desarchivado' : 'Chat archivado')
  }
  function doDelete() {
    const L = ids(), one = L.length === 1
    const grp = L.some(isGroup)
    dialog(one ? '¿Eliminar este chat?' : '¿Eliminar ' + L.length + ' chats?',
      'Se eliminan del panel con todos sus mensajes y archivos' + (grp ? ' (no sales del grupo en WhatsApp)' : '') + '. Si te vuelven a escribir, el chat reaparecerá.\n\nPara conservar el contacto y borrar solo los mensajes usa «Vaciar chat».',
      [['Cancelar'], ['Eliminar', async () => {
        try {
          const r = await post('/api/chat-delete', { ids: L }); if (!r.ok) throw 0
          L.forEach(removeLocal); done(one ? 'Chat eliminado' : L.length + ' chats eliminados')
        } catch (e) { toast('No se pudo eliminar. Inténtalo de nuevo.') }
      }, true]])
  }
  function removeLocal(id) {
    delete allChats[id]; delete chatState[id]
    ;['draft:', 'star:', 'pin:', 'mute:', 'lastseen:', 'mediavis:'].forEach(p => { try { localStorage.removeItem(p + id) } catch (e) {} })
  }
  function doClear() {
    const L = ids(), one = L.length === 1
    dialog(one ? '¿Vaciar este chat?' : '¿Vaciar ' + L.length + ' chats?', 'Se borran los mensajes del panel. El contacto o grupo se conserva en la lista.', [['Cancelar'], ['Vaciar', async () => {
      try {
        const r = await post('/api/chat-clear', { ids: L }); if (!r.ok) throw 0
        L.forEach(id => { if (allChats[id]) allChats[id].messages = []; try { localStorage.removeItem('draft:' + id) } catch (e) {} })
        each(s => { s.unread = 0; s.markedUnread = false }); done(one ? 'Chat vaciado' : L.length + ' chats vaciados')
      } catch (e) { toast('No se pudo vaciar. Inténtalo de nuevo.') }
    }, true]])
  }
  function doUnread() {
    const allRead = ids().every(i => !getState(i).unread)
    each(s => { if (allRead) { s.unread = 1; s.markedUnread = true } else { s.unread = 0; s.markedUnread = false } }); done(allRead ? 'Marcado como no leído' : 'Marcado como leído')
  }
  function doFav() {
    const all = ids().every(i => getState(i).favorite)
    each(s => { s.favorite = !all }); done(all ? 'Quitado de Favoritos' : 'Añadido a Favoritos')
  }
  function doRestrict() {
    const L = ids(), all = L.every(i => getState(i).restricted)
    const run = () => { each(s => { s.restricted = !all }); done(all ? 'Restricción quitada' : (L.length > 1 ? 'Chats restringidos' : 'Chat restringido')) }
    if (all) return run()
    dialog('Restringir chat', 'Los chats restringidos se ocultan de la lista principal y solo aparecen al buscarlos.\n\nEs una función visual del panel: no cifra la conversación ni la protege con huella o contraseña.', [['Cancelar'], ['Restringir', run]])
  }
  function doLists() {
    const stored = () => { try { return JSON.parse(localStorage.getItem('chatLists') || '[]') } catch (e) { return [] } }
    const names = () => [...new Set([...stored(), ...Object.values(chatState).flatMap(s => s.lists || [])])].sort((a, b) => a.localeCompare(b, 'es'))
    const L = ids()
    sheet('Añadir a lista', (rows, d) => {
      const draw = () => {
        rows.innerHTML = ''
        const add = $('div', 'ws-row', '<span class="i">' + S(G.plus) + '</span><span class="t">Nueva lista</span>')
        add.onclick = () => {
          const inp = $('input', 'ws-in'); inp.placeholder = 'Nombre de la lista'; inp.maxLength = 25
          dialog('Nueva lista', '', [['Cancelar'], ['Crear', dlg => {
            const n = inp.value.trim()
            if (!n) { inp.focus(); return false }
            if (names().some(x => x.toLowerCase() === n.toLowerCase())) { toast('Ya existe una lista con ese nombre'); return false }
            try { localStorage.setItem('chatLists', JSON.stringify([...new Set([...stored(), n])])) } catch (e) {}
            each(s => { s.lists = [...new Set([...(s.lists || []), n])] }); persistState(); renderChats(); draw()
          }]], inp)
          setTimeout(() => inp.focus(), 80)
        }
        rows.appendChild(add)
        const ns = names()
        if (!ns.length) rows.appendChild($('div', 'ws-note', 'Aún no tienes listas. Crea una para organizar tus chats (por ejemplo: Clientes, Familia).'))
        ns.forEach(n => {
          const c = L.filter(i => (getState(i).lists || []).includes(n)).length
          const st = c === L.length ? 'on' : (c ? 'half' : '')
          const r = $('div', 'ws-row', '<span class="i">' + S(G.list) + '</span><span class="t"></span><span class="ws-cb ' + st + '">' + (st ? S(st === 'half' ? '<path d="M7 12h10"/>' : G.check, 16, 3) : '') + '</span>')
          r.querySelector('.t').textContent = n
          r.onclick = () => { each(s => { const l = s.lists || []; s.lists = c === L.length ? l.filter(x => x !== n) : [...new Set([...l, n])] }); persistState(); renderChats(); draw() }
          rows.appendChild(r)
        })
        const ok = $('div', 'ws-row', '<span class="i"></span><span class="t" style="color:#21c063;text-align:right">Hecho</span>'); ok.onclick = () => { d.remove(); done() }; rows.appendChild(ok)
      }
      draw()
    }, 'Las listas aparecen como filtros en la parte superior de tus chats.')
  }
  async function doBlock() {
    const id = ids()[0], nm = nameOf(id), was = isBlocked(id)
    const run = async () => {
      try {
        const r = await post('/api/block', { chatId: id, block: !was }); if (!r.ok) throw new Error(r.error)
        await loadBlocked(); done(was ? 'Contacto desbloqueado' : 'Contacto bloqueado')
      } catch (e) { toast(was ? 'No se pudo desbloquear' : 'No se pudo bloquear. ¿El bot está conectado?') }
    }
    if (was) return run()
    dialog('¿Bloquear a ' + nm + '?', 'Dejarás de recibir sus mensajes y llamadas. Puedes desbloquearlo cuando quieras.', [['Cancelar'], ['Bloquear', run, true]])
  }
  function doShortcut() {
    const id = ids()[0], url = location.origin + '/chat.html?id=' + encodeURIComponent(id)
    dialog('Crear acceso directo', 'Una página web no puede crear accesos directos por sí sola; es una limitación del navegador.\n\nPuedes hacerlo tú: abre el chat y, en el menú ⋮ de tu navegador, elige «Añadir a la pantalla de inicio».', [
      ['Cerrar'],
      ['Copiar enlace', () => { try { navigator.clipboard.writeText(url).then(() => toast('Enlace copiado')) } catch (e) { toast('No se pudo copiar') } }],
      ['Abrir chat', () => { location.href = url }]])
  }
  function doSelectAll() {
    document.querySelectorAll('.chat-item').forEach(el => { if (el._cid) selChats.add(el._cid) })
    renderSelBar(); markSel()
  }
  const viewContact = () => { const id = ids()[0]; location.href = (isGroup(id) ? '/group.html?id=' : '/contact.html?id=') + encodeURIComponent(id) }

  function openMenu(anchor) {
    loadBlocked()
    const L = ids(), sts = L.map(getState), one = L.length === 1
    const visible = [...document.querySelectorAll('.chat-item')].filter(e => e._cid).length
    const rows = []
    if (one) rows.push(['Crear acceso directo', doShortcut], [isGroup(L[0]) ? 'Ver info. del grupo' : 'Ver contacto', viewContact])
    rows.push([sts.every(s => !s.unread) ? 'Marcar como no leído' : 'Marcar como leído', doUnread])
    if (L.length < visible) rows.push(['Seleccionar todos', doSelectAll])
    rows.push([sts.every(s => s.restricted) ? 'Quitar restricción' : 'Restringir chat', doRestrict])
    rows.push([sts.every(s => s.favorite) ? 'Quitar de Favoritos' : 'Añadir a Favoritos', doFav])
    rows.push(['Añadir a lista', doLists], ['Vaciar chat', doClear])
    if (one && !isGroup(L[0])) rows.push([isBlocked(L[0]) ? 'Desbloquear' : 'Bloquear', doBlock])
    dropMenu(anchor, rows)
  }

  // ---------- la lista: iconos SVG en lugar de emojis ----------
  const SM = (k) => S(G[k], 17, 1.9)
  function decorate() {
    const c = document.getElementById('chatList'); if (!c) return
    c.querySelectorAll('.chat-item').forEach(el => {
      const id = el._cid; if (!id) return
      const st = getState(id)
      if (st.unread === 0 && st.markedUnread) st.markedUnread = false
      const nm = el.querySelector('.chat-name')
      if (nm) { const w = document.createTreeWalker(nm, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/(\s(⭐|🔕))+\s*$/, '') }
      const row = el.querySelector('.chat-row2'); if (!row) return
      row.querySelectorAll(':scope > div:not(.chat-preview):not(.badge):not(.ws-flags)').forEach(x => { if (/📌/.test(x.textContent)) x.remove() })
      row.querySelectorAll('.ws-flags').forEach(x => x.remove())
      const dot = st.markedUnread && (st.unread || 0) <= 1
      if (dot) row.querySelectorAll('.badge').forEach(b => b.remove())
      const f = $('div', 'ws-flags')
      if (isBlocked(id)) f.innerHTML += SM('block')
      if (st.muted) f.innerHTML += SM('bellOff')
      if (st.pinned) f.innerHTML += SM('pin')
      if (dot) f.appendChild($('div', 'ws-dot'))
      if (f.childNodes.length) { const b = row.querySelector('.badge'); b ? row.insertBefore(f, b) : row.appendChild(f) }
      if (dot) el.classList.add('has-unread')
    })
    // fila «Archivados»: icono SVG
    const arch = [...c.children].find(x => !x.classList.contains('chat-item') && /Archivados/.test(x.textContent || ''))
    if (arch) { const ic = arch.firstElementChild; if (ic && !ic.dataset.ws) { ic.dataset.ws = '1'; ic.innerHTML = S(G.archive, 24, 1.8); ic.style.color = '#8d979e'; ic.style.fontSize = '0' } }
    // fijados arriba de todo
    const pinned = [...c.querySelectorAll('.chat-item')].filter(e => e._cid && getState(e._cid).pinned)
    if (pinned.length) {
      const anchor = [...c.children].find(x => (x.classList.contains('section-label') || x.classList.contains('chat-item')) && !pinned.includes(x))
      pinned.forEach(p => { if (anchor) c.insertBefore(p, anchor); })
    }
    markSel()
  }
  const __r = renderChats
  renderChats = function () { __r.apply(this, arguments); decorate() }

  // sincroniza con otras pestañas/dispositivos
  if (typeof socket !== 'undefined') {
    socket.on('chats_deleted', ({ ids: d }) => { (d || []).forEach(removeLocal); persistState(); renderChats() })
    socket.on('chats_cleared', ({ ids: d }) => { (d || []).forEach(i => { if (allChats[i]) allChats[i].messages = [] }); renderChats() })
  }
  loadBlocked()
  setTimeout(() => { renderChats() }, 0)
})()
