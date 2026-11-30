// Novedades (Estados + Canales) estilo WhatsApp. Usa /api/novedades/*, /api/me, /api/pfp.
;(function () {
  'use strict'
  const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e }
  const S = (p, w, sw, fill) => '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="' + (fill ? 'none' : 'currentColor') + '" stroke-width="' + (sw || 1.9) + '" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'
  const IC = {
    search: S('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/>', 26, 2),
    dots: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
    back: S('<path d="M20 12H5M11 5l-7 7 7 7"/>', 26, 2), x: S('<path d="M6 6l12 12M18 6L6 18"/>', 24, 2),
    lock: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17 9V7a5 5 0 0 0-10 0v2H5.5A1.5 1.5 0 0 0 4 10.5v9A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 18.5 9zM9 7a3 3 0 0 1 6 0v2H9zm3 6.2a1.6 1.6 0 0 1 .8 3v1.3h-1.6v-1.3a1.6 1.6 0 0 1 .8-3z"/></svg>',
    plus: S('<path d="M12 5v14M5 12h14"/>', 20, 2.6),
    pen: S('<path d="M4 20l1-4.3L16.7 4a2 2 0 0 1 2.8 2.8L7.8 18.5z"/><path d="M14.5 6.2l3.3 3.3"/>', 26, 2),
    cam: S('<path d="M4 8a2 2 0 0 1 2-2h1.2l1-1.6h5.6l1 1.6H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="11.5" cy="13" r="3.2"/><path d="M19 2.5v4M17 4.5h4"/>', 30, 1.9),
    person: '<svg viewBox="0 0 24 24" width="54%" height="54%" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c0-4.2 3.6-6.6 8.2-6.6s8.2 2.4 8.2 6.6z"/></svg>',
    ok: S('<path d="M4 12.5l4.5 4.5L18 7.5"/>', 20, 2), sticker: S('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5V13l-7 7H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M13 20v-4a3 3 0 0 1 3-3h4"/>', 19, 1.9),
    photo: S('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3.5 16.5l4.5-4.5 3.5 3.5 3-3 6 5.5M8 9h.01"/>', 19, 1.9), video: S('<rect x="3" y="6.5" width="12.5" height="11" rx="2.6"/><path d="M15.5 10.5l5.5-3v9l-5.5-3"/>', 19, 1.9),
    trash: S('<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>', 24), send: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.2 15 12 3.4 13.8z"/></svg>',
    heart: S('<path d="M12 20.3S4.2 15.6 2.8 10.7C1.9 7.6 4 4.9 6.9 4.9c2 0 3.6 1 5.1 3.1 1.5-2.1 3.1-3.1 5.1-3.1 2.9 0 5 2.7 4.1 5.8-1.4 4.9-9.2 9.6-9.2 9.6z"/>', 26), dl: S('<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14"/>', 24),
    pal: S('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.5-1.8-.3-1 .3-2 1.4-2H17a4 4 0 0 0 4-4c0-5-4-10.2-9-10.2z"/><path d="M7.5 11h.01M9.5 7.5h.01M14 7.5h.01"/>', 26), link: S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>', 24)
  }
  const COLORS = ['#128c7e', '#7b3fa0', '#c2410c', '#1d4ed8', '#be185d', '#4d7c0f', '#0f766e', '#a16207'], FONTS = ['Roboto,Arial,sans-serif', 'Georgia,serif', '"Courier New",monospace', '"Comic Sans MS",cursive', 'Impact,sans-serif']
  const PAL = [['#0d3b4f', '#4db8e8'], ['#0f3f38', '#4fd1b5'], ['#133b22', '#3fd07a'], ['#3d2f1c', '#e8b64d'], ['#3a2147', '#c58be8'], ['#4a2326', '#ef8a8a']]
  const hash = s => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h }
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const hm = ts => new Date(ts).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
  function when(ts) { const d = new Date(ts), n = new Date(), y = new Date(n); y.setDate(y.getDate() - 1); return d.toDateString() === n.toDateString() ? 'Hoy, ' + hm(ts) : d.toDateString() === y.toDateString() ? 'Ayer, ' + hm(ts) : d.toLocaleDateString('es') + ', ' + hm(ts) }
  function dateShort(ts) { const d = new Date(ts), n = new Date(), y = new Date(n); y.setDate(y.getDate() - 1); return d.toDateString() === n.toDateString() ? hm(ts) : d.toDateString() === y.toDateString() ? 'Ayer' : d.toLocaleDateString('es-UY', { day: '2-digit', month: '2-digit', year: 'numeric' }) }
  const post = (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json())
  const get = u => fetch(u).then(r => r.json())

  // ---------- componentes propios ----------
  let tT
  const toast = t => { document.querySelectorAll('.nv-toast').forEach(x => x.remove()); const m = $('div', 'nv-toast'); m.textContent = t; document.body.appendChild(m); clearTimeout(tT); tT = setTimeout(() => m.remove(), 2600) }
  function dialog(title, msg, btns, body) {
    const d = $('div', 'nv-dim', '<div class="nv-dlg"><h3></h3><p></p><div class="nv-bt"></div></div>'), b = d.firstChild
    b.querySelector('h3').textContent = title || ''; if (!title) b.querySelector('h3').remove()
    b.querySelector('p').textContent = msg || ''; if (!msg) b.querySelector('p').remove()
    if (body) b.insertBefore(body, b.querySelector('.nv-bt'))
    btns.forEach(([l, f, red]) => { const s = $('span', red ? 'red' : ''); s.textContent = l; s.onclick = () => { if (f && f(d) === false) return; d.remove() }; b.querySelector('.nv-bt').appendChild(s) })
    d.onclick = e => { if (e.target === d) d.remove() }; document.body.appendChild(d); return d
  }
  function sheet(title, build) {
    const d = $('div', 'nv-dim end', '<div class="nv-sheet"><div class="nv-st"></div><div class="rows"></div></div>'); d.querySelector('.nv-st').textContent = title
    d.onclick = e => { if (e.target === d) d.remove() }; document.body.appendChild(d); build(d.querySelector('.rows'), d); return d
  }
  const layers = []
  const push = f => { layers.push(f); history.pushState({ nv: layers.length }, '') }
  const pop = () => { if (layers.length) history.back() }
  window.addEventListener('popstate', () => { const f = layers.pop(); if (f) f() })

  // ---------- avatares ----------
  const PFP = (() => { try { return JSON.parse(localStorage.getItem('pfpCache') || '{}') } catch (e) { return {} } })()
  function avatar(key, size, jid, img) {
    const [bg, fg] = PAL[hash(key) % PAL.length], a = $('div', 'nv-av', IC.person)
    a.style.cssText = 'width:' + size + 'px;height:' + size + 'px;background-color:' + bg + ';color:' + fg
    const set = u => { if (!u) return; const im = new Image(); im.onload = () => { a.innerHTML = ''; a.style.backgroundImage = 'url("' + u + '")' }; im.src = u }
    if (img) set(img)
    else if (jid && jid !== 'me') { const c = PFP[jid]; if (c && c.url) set(c.url); if (!c || Date.now() - c.t > 6 * 3600e3) fetch('/api/pfp/' + encodeURIComponent(jid)).then(r => r.json()).then(r => { PFP[jid] = { url: r.url || '', t: Date.now() }; try { localStorage.setItem('pfpCache', JSON.stringify(PFP)) } catch (e) {} set(r.url) }).catch(() => {}) }
    return a
  }
  function ring(n, unseen) {
    const R = 26, step = 360 / n, gap = n > 1 ? Math.min(12, step / 4) : 0, pt = a => { const r = (a - 90) * Math.PI / 180; return [30 + R * Math.cos(r), 30 + R * Math.sin(r)] }
    let p = ''
    for (let i = 0; i < n; i++) {
      const col = i < n - unseen ? '#3b474f' : '#21c063'
      if (n === 1) { p += '<circle cx="30" cy="30" r="' + R + '" fill="none" stroke="' + col + '" stroke-width="2.6"/>'; continue }
      const a = pt(i * step + gap / 2), b = pt((i + 1) * step - gap / 2)
      p += '<path d="M' + a[0] + ' ' + a[1] + 'A' + R + ' ' + R + ' 0 ' + (step - gap > 180 ? 1 : 0) + ' 1 ' + b[0] + ' ' + b[1] + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"/>'
    }
    return '<svg class="nv-ring" viewBox="0 0 60 60" width="60" height="60">' + p + '</svg>'
  }

  // ---------- estado ----------
  let data = { me: { items: [] }, contacts: [], privacy: { mode: 'contacts', list: [] } }, canales = [], caps = {}, meUrl = '', query = '', searching = false
  let seen = new Set(); try { seen = new Set(JSON.parse(localStorage.getItem('stSeen') || '[]')) } catch (e) {}
  const saveSeen = () => { try { localStorage.setItem('stSeen', JSON.stringify([...seen].slice(-400))) } catch (e) {} }
  const head = document.getElementById('nvHead'), main = document.getElementById('nvMain')

  async function reload() {
    try { const [a, b] = await Promise.all([get('/api/novedades/estados'), get('/api/novedades/canales')]); if (a.ok) data = a; if (b.ok) { canales = b.canales; caps = b.caps || {} } } catch (e) {}
    draw()
  }
  let rT; const reloadSoon = () => { clearTimeout(rT); rT = setTimeout(reload, 600) }

  // ---------- pantalla principal ----------
  function drawHead() {
    head.innerHTML = ''
    if (searching) {
      const b = $('span', 'nv-ib', IC.back); b.onclick = () => { searching = false; query = ''; drawHead(); draw() }
      const i = $('input', 'nv-si'); i.placeholder = 'Buscar'; i.value = query; i.oninput = () => { query = i.value; draw() }; head.append(b, i); setTimeout(() => i.focus(), 40); return
    }
    const t = $('div', 'nv-title'); t.textContent = 'Novedades'
    const s = $('span', 'nv-ib', IC.search); s.onclick = () => { searching = true; drawHead() }
    const m = $('span', 'nv-ib', IC.dots); m.onclick = openMenu; head.append(t, s, m)
  }
  function openMenu() {
    const d = $('div', 'nv-dim nv-clear', '<div class="nv-menu"></div>')
    ;[['Privacidad del estado', openPrivacy], ['Seguir canal con enlace', openFollow], ['Actualizar', () => { reload(); toast('Actualizado') }]].forEach(([l, f]) => { const r = $('div', 'nv-mi'); r.textContent = l; r.onclick = () => { d.remove(); f() }; d.firstChild.appendChild(r) })
    d.onclick = e => { if (e.target === d) d.remove() }; document.body.appendChild(d)
  }
  const label = it => it.type === 'image' ? 'Foto' : it.type === 'video' ? 'Vídeo' : (it.text || 'Estado')
  function addRow(title, sub, av, onclick, badge) {
    const r = $('div', 'nv-row', '<div class="wrap"></div><div class="tx"><div class="t"></div><div class="s"></div></div>')
    r.querySelector('.wrap').appendChild(av); if (badge) r.querySelector('.wrap').insertAdjacentHTML('beforeend', '<span class="nv-plus">' + IC.plus + '</span>')
    r.querySelector('.t').textContent = title; r.querySelector('.s').textContent = sub; r.onclick = onclick; return r
  }
  function draw() {
    main.innerHTML = ''
    const q = norm(query)
    const mine = data.me.items, hasMine = mine.length
    const sec = (t, extra) => { const h = $('div', 'nv-sec', '<span></span>'); h.firstChild.textContent = t; if (extra) h.appendChild(extra); main.appendChild(h) }
    if (!q) {
      const lock = $('span', 'nv-lockb', IC.lock); lock.onclick = openPrivacy; lock.setAttribute('aria-label', 'Privacidad del estado'); sec('Estados', lock)
      const unseenMine = mine.filter(i => !seen.has(i.id)).length
      const av = avatar('me', 48, 'me', meUrl)
      if (hasMine) { const w = $('div', 'nv-ringw'); w.innerHTML = ring(mine.length, unseenMine); av.style.cssText += ';position:absolute;left:6px;top:6px;width:48px;height:48px'; w.appendChild(av); main.appendChild(addRow('Mi estado', when(mine.at(-1).timestamp), w, () => openViewer({ senderId: 'me', name: 'Tú', items: mine }, 0, true))) }
      else main.appendChild(addRow('Añadir estado', '¿Cómo te sientes?', av, addMenu, true))
      const ch1 = canales[0]
      main.appendChild(addRow('Añadir estado del canal', 'Desaparece después de 24 horas.', avatar(ch1 ? ch1.id : 'canal', 48, null, ch1 && ch1.picture), () => dialog('No disponible', 'Publicar estados de canal no es posible desde este panel: Baileys no incluye esa función.', [['Entendido']]), true))
    }
    // estados de contactos
    const cs = data.contacts.filter(c => !q || norm(c.name).includes(q))
    const unseenOf = c => c.items.filter(i => !seen.has(i.id)).length
    const recent = cs.filter(c => unseenOf(c)), viewed = cs.filter(c => !unseenOf(c))
    const crow = c => { const w = $('div', 'nv-ringw'), u = unseenOf(c), av = avatar(c.senderId, 48, c.senderId); av.style.cssText += ';position:absolute;left:6px;top:6px'; w.innerHTML = ring(c.items.length, u); w.appendChild(av); const r = addRow(c.name, when(c.items.at(-1).timestamp), w, () => openViewer(c, Math.max(0, c.items.findIndex(i => !seen.has(i.id))), false)); if (u) r.querySelector('.t').style.fontWeight = '600'; return r }
    if (recent.length) { sec(q ? 'Estados' : 'Recientes'); recent.forEach(c => main.appendChild(crow(c))) }
    if (viewed.length) { sec('Vistos'); viewed.forEach(c => main.appendChild(crow(c))) }
    // canales
    const plus = $('span', 'nv-lockb', IC.plus); plus.onclick = openFollow; plus.setAttribute('aria-label', 'Seguir canal')
    const chs = canales.filter(c => !q || norm(c.name).includes(q))
    sec('Canales', q ? null : plus)
    if (!chs.length) { const e = $('div', 'nv-empty'); e.textContent = q ? 'No se encontraron canales seguidos. El directorio de canales no está disponible; usa «Seguir canal con enlace».' : 'Aún no hay canales. Pulsa + y pega el enlace de un canal para seguirlo.'; main.appendChild(e) }
    chs.forEach(c => {
      const r = $('div', 'nv-row nv-ch', '<div class="wrap"></div><div class="tx"><div class="t1"><span class="t"></span><span class="d"></span></div><div class="s"><span class="ck"></span><span class="ty"></span><span class="pv"></span></div></div>')
      const av = avatar(c.id, 54, null, c.picture); r.querySelector('.wrap').appendChild(av)
      r.querySelector('.t').textContent = c.name
      if (c.last) { r.querySelector('.d').textContent = dateShort(c.last.ts); r.querySelector('.ck').innerHTML = IC.ok; r.querySelector('.ty').innerHTML = c.last.type === 'sticker' ? IC.sticker : c.last.type === 'image' ? IC.photo : c.last.type === 'video' ? IC.video : ''; r.querySelector('.pv').textContent = c.last.text || ({ sticker: 'Sticker', image: 'Foto', video: 'Vídeo', audio: 'Audio', document: 'Documento' })[c.last.type] || ''; if (!r.querySelector('.ty').innerHTML) r.querySelector('.ty').remove() } else { r.querySelector('.s').innerHTML = ''; r.querySelector('.s').textContent = 'Sin publicaciones recibidas' }
      r.onclick = () => openChannel(c); main.appendChild(r)
    })
    main.appendChild($('div', 'nv-pad'))
  }
  function addMenu() {
    sheet('Añadir estado', (rows, d) => {
      ;[[IC.pen, 'Texto', () => openTextComposer()], [IC.photo, 'Foto o vídeo', () => pickMedia()]].forEach(([ic, t, f]) => { const r = $('div', 'nv-sr', '<span class="i">' + ic + '</span><span class="t"></span>'); r.lastChild.textContent = t; r.onclick = () => { d.remove(); f() }; rows.appendChild(r) })
    })
  }
  document.getElementById('nvPen').onclick = () => openTextComposer()
  document.getElementById('nvCam').onclick = () => pickMedia()

  // ---------- publicar ----------
  const privTxt = () => { const p = data.privacy || {}; return ({ contacts: 'tus contactos', except: 'tus contactos, excepto ' + (p.except || []).length, only: (p.only || []).length + ' contacto(s) elegidos', friends: (p.friends || []).length + ' mejores amigos' })[p.mode] || 'tus contactos' }
  async function publish(body, close) {
    const r = await post('/api/novedades/publicar', body).catch(() => ({ ok: false, error: 'Error de conexión' }))
    if (!r.ok) { toast(r.error || 'No se pudo publicar'); return false }
    toast('Estado publicado'); close && close(); reload(); return true
  }
  function openTextComposer() {
    let ci = 0, fi = 0, busy = false
    const el = $('div', 'nv-comp', '<div class="top"><span class="nv-ib" id="a">' + IC.x + '</span><span class="sp"></span><span class="nv-ib" id="b">' + IC.pal + '</span><span class="nv-ib" id="c"><b style="font-size:18px">Aa</b></span></div><div class="mid"><textarea maxlength="700" placeholder="Escribe un estado"></textarea></div><div class="bot"><div class="nv-note"></div><button class="nv-fab-send">' + IC.send + '</button></div>')
    document.body.appendChild(el); push(() => el.remove())
    const ta = el.querySelector('textarea'), paint = () => { el.style.background = COLORS[ci]; ta.style.fontFamily = FONTS[fi]; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px' }
    el.querySelector('.nv-note').textContent = 'Se compartirá con ' + privTxt() + ' · desaparece en 24 h'
    el.querySelector('#a').onclick = pop; el.querySelector('#b').onclick = () => { ci = (ci + 1) % COLORS.length; paint() }; el.querySelector('#c').onclick = () => { fi = (fi + 1) % FONTS.length; paint() }
    ta.oninput = paint; paint(); setTimeout(() => ta.focus(), 120)
    const btn = el.querySelector('.nv-fab-send')
    btn.onclick = async () => { if (busy) return; const t = ta.value.trim(); if (!t) return toast('Escribe algo primero'); busy = true; btn.style.opacity = .5; const ok = await publish({ text: t, color: COLORS[ci], font: fi + 1 }, pop); if (!ok) { busy = false; btn.style.opacity = 1 } }
  }
  function pickMedia() {
    const f = $('input'); f.type = 'file'; f.accept = 'image/*,video/*'
    f.onchange = async () => {
      const fl = f.files[0]; if (!fl) return
      if (fl.type.startsWith('video/') && fl.size > 30 * 1024 * 1024) return toast('El vídeo supera los 30 MB')
      try {
        const isV = fl.type.startsWith('video/'), url = isV ? await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(fl) }) : await shrink(fl)
        mediaComposer(url, isV)
      } catch (e) { toast('No se pudo leer el archivo') }
    }
    f.click()
  }
  function shrink(file) {
    return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)) }; im.onerror = no; im.src = u })
  }
  function mediaComposer(url, isV) {
    let busy = false
    const el = $('div', 'nv-comp dark', '<div class="top"><span class="nv-ib" id="a">' + IC.x + '</span></div><div class="mid media"></div><div class="bot col"><input class="cap" placeholder="Añade un pie de foto…" maxlength="700"><div class="row"><div class="nv-note"></div><button class="nv-fab-send">' + IC.send + '</button></div></div>')
    const m = isV ? $('video') : $('img'); m.src = url; if (isV) { m.controls = true; m.playsInline = true; m.muted = true } el.querySelector('.mid').appendChild(m)
    el.querySelector('.nv-note').textContent = 'Se compartirá con ' + privTxt() + ' · desaparece en 24 h'
    document.body.appendChild(el); push(() => el.remove()); el.querySelector('#a').onclick = pop
    const btn = el.querySelector('.nv-fab-send')
    btn.onclick = async () => { if (busy) return; busy = true; btn.style.opacity = .5; toast('Publicando…'); const ok = await publish({ mediaUrl: url, caption: el.querySelector('.cap').value.trim() }, pop); if (!ok) { busy = false; btn.style.opacity = 1 } }
  }

  // ---------- privacidad de estados (pantalla completa) ----------
  const pst = $('style'); pst.id = 'nv-priv-style'
  pst.textContent = `
.nv-pv{padding-bottom:30px}.nv-pvl{padding:22px 22px 10px;color:var(--sub);font-size:16px}
.nv-pr{display:flex;align-items:center;gap:20px;padding:10px 22px 10px 16px;cursor:pointer;min-height:76px;box-sizing:border-box}.nv-pr:active{background:#141c21}
.nv-pc{width:48px;height:48px;border-radius:50%;background:#1d2327;display:flex;align-items:center;justify-content:center;color:var(--tx);flex-shrink:0}
.nv-pr .tx{flex:1;min-width:0}.nv-pr .t{font-size:19px}.nv-pr .e{font-size:16.5px;font-weight:500;color:var(--gr);margin-top:5px;display:inline-flex;align-items:center;gap:6px;padding:4px 0}
.nv-ra{width:28px;height:28px;border-radius:50%;border:2px solid #8d979e;box-sizing:border-box;flex-shrink:0;display:flex;align-items:center;justify-content:center;transition:border-color .12s}.nv-pr.on .nv-ra{border-color:var(--gr)}.nv-pr.on .nv-ra:after{content:"";width:14px;height:14px;border-radius:50%;background:var(--gr)}
.nv-hr{height:1px;background:#161b1f;margin:8px 0}
.nv-sw{display:flex;align-items:flex-start;gap:20px;padding:14px 22px 14px 22px;cursor:pointer}.nv-sw .ic{width:34px;display:flex;justify-content:center;color:#aab3b9;padding-top:6px;flex-shrink:0}.nv-sw .tx{flex:1;min-width:0}.nv-sw .t{font-size:19px}.nv-sw .s{font-size:16.5px;color:var(--sub);margin-top:4px;line-height:1.4}
.nv-tg{width:60px;height:36px;border-radius:18px;border:2px solid #8d979e;box-sizing:border-box;background:#1d2327;display:flex;align-items:center;padding:0 4px;flex-shrink:0;opacity:.75}.nv-tg i{width:24px;height:24px;border-radius:50%;background:#8d979e;display:flex;align-items:center;justify-content:center;color:#1d2327}
.nv-ed .nv-srch{margin:10px 14px 4px}.nv-ed .nv-srch input{width:100%;box-sizing:border-box;background:#171c20;border:0;outline:0;color:var(--tx);font-size:17px;padding:12px 18px;border-radius:24px;caret-color:var(--gr)}
.nv-cr{display:flex;align-items:center;gap:16px;padding:8px 18px;cursor:pointer;min-height:66px;box-sizing:border-box}.nv-cr:active{background:#141c21}.nv-cr .n{flex:1;min-width:0;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nv-ck{width:28px;height:28px;border-radius:50%;border:2px solid #7d878e;display:flex;align-items:center;justify-content:center;color:#08130c;flex-shrink:0}.nv-cr.on .nv-ck{background:var(--gr);border-color:var(--gr)}.nv-ck svg{display:none}.nv-cr.on .nv-ck svg{display:block}
.nv-fabk{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom));width:58px;height:58px;border-radius:18px;border:0;background:var(--gr);color:#08130c;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.45);cursor:pointer;z-index:1450}
.nv-cnt{padding:8px 22px 4px;color:var(--sub);font-size:14px}`
  document.head.appendChild(pst)
  const PI = {
    person: S('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.6 3-5.6 7-5.6s7 2 7 5.6z"/>', 26, 1.9),
    minus: S('<circle cx="9.5" cy="8" r="3.4"/><path d="M3 20c0-3.5 2.8-5.4 6.5-5.4 1.3 0 2.4.2 3.4.7"/><path d="M15.5 6.5l4 4M19.5 6.5l-4 4"/>', 28, 1.9),
    check: S('<circle cx="9.5" cy="8" r="3.4"/><path d="M3 20c0-3.5 2.8-5.4 6.5-5.4 1.3 0 2.4.2 3.4.7"/><path d="M14.5 9.5l2 2 3.6-4"/>', 28, 1.9),
    heart: '<svg viewBox="0 0 24 24" width="34" height="34"><defs><linearGradient id="pvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b266ff"/><stop offset="1" stop-color="#7a2bd6"/></linearGradient></defs><path fill="url(#pvg)" d="M12 21S3.3 15.8 2 10.4C1.2 7 3.5 4 6.8 4c2 0 3.7 1 5.2 3.1C13.5 5 15.2 4 17.2 4 20.5 4 22.8 7 22 10.4 20.7 15.8 12 21 12 21z"/></svg>',
    share: S('<path d="M5 9V7.5A1.5 1.5 0 0 1 6.5 6H19M16 3l3 3-3 3M19 15v1.5a1.5 1.5 0 0 1-1.5 1.5H5M8 21l-3-3 3-3"/>', 28, 1.9),
    chev: S('<path d="M9 5l7 7-7 7"/>', 18, 2.6), ok: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 28, 2.4), okS: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 18, 3)
  }
  function screen(title, bodyEl, cls) {
    const el = $('div', 'nv-scr ' + (cls || ''), '<div class="nv-sh"><span class="nv-ib" id="b">' + IC.back + '</span><div class="who"><div class="n"></div></div></div><div class="posts" style="padding:0;background:var(--nvbg)"></div>')
    el.querySelector('.n').textContent = title; el.querySelector('#b').onclick = pop; el.querySelector('.posts').appendChild(bodyEl)
    document.body.appendChild(el); push(() => el.remove()); return el
  }
  function openPrivacy() {
    get('/api/novedades/privacidad').then(showPrivacy).catch(() => toast('No se pudo cargar la privacidad'))
  }
  function showPrivacy(p) {
    const st = { mode: p.mode, except: p.except || [], only: p.only || [], friends: p.friends || [] }, contacts = p.contacts || []
    const body = $('div', 'nv-pv')
    const save = async () => { const r = await post('/api/novedades/privacidad', st).catch(() => ({ ok: false })); if (r.ok) data.privacy = { ...st }; else toast(r.error || 'No se pudo guardar'); return r.ok }
    const subs = { except: () => st.except.length + ' excluidos', only: () => st.only.length + ' incluidos', friends: () => st.friends.length ? st.friends.length + ' incluidos' : 'Incluir personas' }
    const ROWS = [['contacts', 'Mis contactos', PI.person], ['except', 'Mis contactos, excepto…', PI.minus], ['only', 'Solo compartir con…', PI.check], ['friends', 'Mejores amigos', PI.heart]]
    const draw = () => {
      body.innerHTML = '<div class="nv-pvl">Público que puede ver mi estado</div>'
      ROWS.forEach(([k, title, ic]) => {
        const r = $('div', 'nv-pr' + (st.mode === k ? ' on' : ''), '<div class="nv-pc">' + ic + '</div><div class="tx"><div class="t"></div></div><span class="nv-ra"></span>')
        r.querySelector('.t').textContent = title
        if (k !== 'contacts') {
          const e = $('div', 'e'); e.innerHTML = '<span></span>' + PI.chev; e.firstChild.textContent = subs[k]() + (k === 'friends' && !st.friends.length ? '' : ' • Editar'); r.querySelector('.tx').appendChild(e)
          e.onclick = ev => { ev.stopPropagation(); edit(k, title) }
        }
        r.onclick = async () => {
          if (k !== 'contacts' && !st[k].length) return edit(k, title)
          st.mode = k; draw(); if (await save()) toast('Privacidad guardada')
        }
        body.appendChild(r)
      })
      body.appendChild($('div', 'nv-hr'))
      const sw = $('div', 'nv-sw', '<span class="ic">' + PI.share + '</span><div class="tx"><div class="t">Permitir compartir</div><div class="s">Deja que las personas que pueden ver tu estado lo vuelvan a compartir y lo reenvíen.</div></div><span class="nv-tg"><i><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 12h10"/></svg></i></span>')
      sw.onclick = () => dialog('No disponible', 'Baileys no permite cambiar la opción «Permitir compartir», así que este panel no puede modificarla. Puedes cambiarla desde WhatsApp en tu teléfono.', [['Entendido']])
      body.appendChild(sw)
    }
    draw(); screen('Privacidad de estados', body)
    function edit(key, title) {
      const sel = new Set(st[key]), eb = $('div', 'nv-ed'); let q = ''
      eb.innerHTML = '<div class="nv-srch"><input placeholder="Buscar contacto"></div><div class="nv-cnt"></div><div class="lst"></div>'
      const lst = eb.querySelector('.lst'), cnt = eb.querySelector('.nv-cnt'), inp = eb.querySelector('input')
      const rows = () => {
        lst.innerHTML = ''; const f = contacts.filter(c => !q || norm(c.name).includes(q) || c.id.includes(q.replace(/\D/g, '') || '@@'))
        cnt.textContent = sel.size + (key === 'except' ? ' excluidos' : ' incluidos') + ' de ' + contacts.length
        if (!contacts.length) { const e = $('div', 'nv-empty'); e.textContent = 'No hay contactos en el panel todavía.'; lst.appendChild(e) }
        f.forEach(c => {
          const r = $('div', 'nv-cr' + (sel.has(c.id) ? ' on' : ''), '<span class="n"></span><span class="nv-ck">' + PI.okS + '</span>'); r.firstChild.textContent = c.name
          r.insertBefore(avatar(c.id, 48, c.id), r.firstChild); r.onclick = () => { sel.has(c.id) ? sel.delete(c.id) : sel.add(c.id); r.classList.toggle('on', sel.has(c.id)); cnt.textContent = sel.size + (key === 'except' ? ' excluidos' : ' incluidos') + ' de ' + contacts.length }; lst.appendChild(r)
        })
        lst.appendChild($('div', 'nv-pad'))
      }
      inp.oninput = () => { q = norm(inp.value); rows() }; rows()
      const el = screen(title, eb, 'nv-edscr'), fab = $('button', 'nv-fabk', PI.ok); el.appendChild(fab)
      fab.onclick = async () => {
        if (key !== 'except' && !sel.size) return toast('Elige al menos un contacto')
        st[key] = [...sel]; if (key !== 'except' || sel.size || st.mode === 'except') st.mode = key
        pop(); if (await save()) { draw(); toast('Privacidad guardada') }
      }
    }
  }

  // ---------- visor de estados ----------
  function openViewer(group, start, own) {
    let i = start, raf = 0, t0 = 0, dur = 5000, paused = false, held = 0, elapsed = 0, vid = null
    const items = group.items
    const el = $('div', 'nv-vw', '<div class="bars"></div><div class="hd"><span class="ava"></span><div class="who"><div class="n"></div><div class="w"></div></div><span class="nv-ib" id="del" style="display:none">' + IC.trash + '</span><span class="nv-ib" id="dl">' + IC.dl + '</span><span class="nv-ib" id="cl">' + IC.x + '</span></div><div class="stage"></div><div class="cap"></div><div class="react" style="display:none"></div><div class="ft"></div>')
    document.body.appendChild(el); push(() => { cancelAnimationFrame(raf); el.remove(); draw() })
    const bars = el.querySelector('.bars'), stage = el.querySelector('.stage'), cap = el.querySelector('.cap')
    el.querySelector('.ava').appendChild(avatar(group.senderId, 40, group.senderId, own ? meUrl : ''))
    el.querySelector('.n').textContent = group.name
    el.querySelector('#cl').onclick = pop
    if (own) el.querySelector('#del').style.display = 'flex'
    const ft = el.querySelector('.ft')
    let inp = null
    if (!own) {
      ft.innerHTML = '<input class="rp" placeholder="Responder" maxlength="500"><span class="nv-ib" id="hr">' + IC.heart + '</span><button class="nv-sendr">' + IC.send + '</button>'
      inp = ft.querySelector('.rp'); inp.onfocus = () => { paused = true }; inp.onblur = () => { paused = false; t0 = performance.now() - elapsed }
      const send = async () => { const t = inp.value.trim(); if (!t) return; const r = await post('/api/novedades/responder', { id: items[i].id, text: t }).catch(() => ({ ok: false, error: 'Error de conexión' })); if (r.ok) { inp.value = ''; inp.blur(); toast('Respuesta enviada') } else toast(r.error || 'No se pudo enviar') }
      ft.querySelector('.nv-sendr').onclick = send; inp.onkeydown = e => { if (e.key === 'Enter') send() }
      const rc = el.querySelector('.react'); ;['❤️', '😂', '😮', '😢', '🙏', '👍'].forEach(em => { const b = $('span'); b.textContent = em; b.onclick = async () => { rc.style.display = 'none'; paused = false; const r = await post('/api/novedades/reaccionar', { id: items[i].id, emoji: em }).catch(() => ({ ok: false })); toast(r.ok ? 'Reacción enviada' : (r.error || 'No se pudo reaccionar')) }; rc.appendChild(b) })
      ft.querySelector('#hr').onclick = () => { rc.style.display = rc.style.display === 'none' ? 'flex' : 'none'; paused = rc.style.display === 'flex'; if (!paused) t0 = performance.now() - elapsed }
    }
    el.querySelector('#dl').onclick = () => { const it = items[i]; if (!it.mediaUrl) return toast('Este estado no tiene archivo para descargar'); const a = $('a'); a.href = it.mediaUrl; a.download = 'estado_' + Date.now(); a.click() }
    el.querySelector('#del').onclick = () => { paused = true; dialog('¿Eliminar este estado?', 'Se eliminará de tu estado y de WhatsApp.', [['Cancelar', () => { paused = false; t0 = performance.now() - elapsed }], ['Eliminar', async () => {
      const r = await post('/api/novedades/eliminar', { id: items[i].id }).catch(() => ({ ok: false, error: 'Error de conexión' }))
      if (!r.ok) { toast(r.error || 'No se pudo eliminar'); paused = false; return }
      items.splice(i, 1); toast('Estado eliminado'); if (!items.length) { pop(); return } if (i >= items.length) i = items.length - 1; paused = false; show(i)
    }, true]]) }
    function bgOf(it) { return it.color || COLORS[hash(it.id) % COLORS.length] }
    function show(n) {
      cancelAnimationFrame(raf); i = n; const it = items[i]; seen.add(it.id); saveSeen(); elapsed = 0; paused = false; vid = null
      bars.innerHTML = items.map((_, k) => '<i><b style="width:' + (k < i ? 100 : 0) + '%"></b></i>').join('')
      el.querySelector('.w').textContent = when(it.timestamp)
      stage.innerHTML = ''; stage.style.background = '#000'; cap.textContent = ''
      if (it.type === 'image' && it.mediaUrl) { const m = $('img'); m.src = it.mediaUrl; stage.appendChild(m); cap.textContent = it.text || ''; dur = 6000 }
      else if (it.type === 'video' && it.mediaUrl) { const m = $('video'); m.src = it.mediaUrl; m.autoplay = true; m.playsInline = true; stage.appendChild(m); vid = m; cap.textContent = it.text || ''; dur = 30000; m.onloadedmetadata = () => { dur = (m.duration || 30) * 1000 }; m.onended = () => next() }
      else { stage.style.background = bgOf(it); const t = $('div', 'tx'); t.textContent = it.text || 'Estado'; stage.appendChild(t); dur = Math.min(10000, 4000 + (it.text || '').length * 60) }
      t0 = performance.now(); tick()
    }
    function tick() {
      raf = requestAnimationFrame(tick)
      if (paused || (vid && vid.paused && !vid.ended && vid.readyState < 3)) { t0 = performance.now() - elapsed; if (vid && paused) vid.pause(); return }
      if (vid && vid.paused && !vid.ended) vid.play().catch(() => {})
      elapsed = vid && vid.duration ? vid.currentTime * 1000 : performance.now() - t0
      const b = bars.children[i] && bars.children[i].firstChild; if (b) b.style.width = Math.min(100, elapsed / dur * 100) + '%'
      if (!vid && elapsed >= dur) next()
    }
    const next = () => { if (i < items.length - 1) show(i + 1); else pop() }
    const prev = () => { if (i > 0) show(i - 1); else show(0) }
    stage.addEventListener('pointerdown', () => { held = Date.now(); paused = true })
    stage.addEventListener('pointerup', e => { const long = Date.now() - held > 220; paused = false; t0 = performance.now() - elapsed; if (long) return; const r = stage.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) prev(); else next() })
    stage.addEventListener('pointercancel', () => { paused = false })
    show(i)
  }

  // ---------- canales ----------
  function openFollow() {
    const inp = $('input', 'nv-in'); inp.placeholder = 'https://whatsapp.com/channel/…'
    dialog('Seguir un canal', 'Pega el enlace del canal. El directorio para buscar canales no está disponible en Baileys.', [['Cancelar'], ['Seguir', async () => {
      const l = inp.value.trim(); if (!l) { inp.focus(); return false }
      toast('Buscando canal…'); const r = await post('/api/novedades/canales/seguir', { link: l }).catch(() => ({ ok: false, error: 'Error de conexión' }))
      if (r.ok) { toast('Ahora sigues «' + (r.name || 'el canal') + '»'); reload() } else toast(r.error || 'No se pudo seguir el canal')
    }]], inp); setTimeout(() => inp.focus(), 80)
  }
  async function openChannel(c) {
    const el = $('div', 'nv-scr', '<div class="nv-sh"><span class="nv-ib" id="b">' + IC.back + '</span><div class="ava"></div><div class="who"><div class="n"></div><div class="w"></div></div><span class="nv-ib" id="m">' + IC.dots + '</span></div><div class="posts"></div>')
    document.body.appendChild(el); push(() => { el.remove(); reload() })
    el.querySelector('#b').onclick = pop; el.querySelector('.ava').appendChild(avatar(c.id, 42, null, c.picture)); el.querySelector('.n').textContent = c.name
    const box = el.querySelector('.posts'); box.innerHTML = '<div class="nv-empty">Cargando…</div>'
    el.querySelector('#m').onclick = () => dialog(c.name, '¿Dejar de seguir este canal?', [['Cancelar'], ['Dejar de seguir', async () => { const r = await post('/api/novedades/canales/dejar', { id: c.id }).catch(() => ({ ok: false, error: 'Error de conexión' })); if (r.ok) { toast('Dejaste de seguir el canal'); pop() } else toast(r.error || 'No se pudo') }, true]])
    const r = await get('/api/novedades/canal/' + encodeURIComponent(c.id)).catch(() => ({ ok: false }))
    if (!r.ok) { box.innerHTML = '<div class="nv-empty">No se pudo cargar el canal</div>'; return }
    el.querySelector('.n').textContent = r.name; el.querySelector('.w').textContent = r.subscribers != null ? r.subscribers + ' seguidores' : 'Canal'
    box.innerHTML = ''
    if (r.description) { const d = $('div', 'nv-info'); d.textContent = r.description; box.appendChild(d) }
    if (!r.posts.length) { const e = $('div', 'nv-empty'); e.textContent = 'No hay publicaciones guardadas. Solo se muestran las que llegan mientras el bot está conectado; Baileys no permite recuperar el historial anterior del canal.'; box.appendChild(e) }
    let lastDay = ''
    r.posts.forEach(p => {
      const day = new Date(p.ts).toDateString(); if (day !== lastDay) { lastDay = day; const dv = $('div', 'nv-day'); dv.textContent = new Date(p.ts).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }); box.appendChild(dv) }
      const b = $('div', 'nv-post' + (p.type === 'sticker' ? ' st' : ''))
      if (p.mediaUrl && p.type === 'image') { const m = $('img'); m.src = p.mediaUrl; b.appendChild(m) } else if (p.mediaUrl && p.type === 'video') { const m = $('video'); m.src = p.mediaUrl; m.controls = true; m.playsInline = true; b.appendChild(m) } else if (p.mediaUrl && p.type === 'sticker') { const m = $('img'); m.src = p.mediaUrl; b.appendChild(m) } else if (p.mediaUrl && p.type === 'audio') { const m = $('audio'); m.src = p.mediaUrl; m.controls = true; b.appendChild(m) }
      if (p.text) { const t = $('div', 'txt'); t.textContent = p.text; b.appendChild(t) }
      const tm = $('div', 'tm'); tm.textContent = hm(p.ts); b.appendChild(tm)
      if (p.serverId && caps.react) { const rc = $('div', 'rc'); ['❤️', '👍', '😂'].forEach(em => { const s = $('span'); s.textContent = em; s.onclick = async () => { const x = await post('/api/novedades/canales/reaccionar', { id: c.id, serverId: p.serverId, emoji: em }).catch(() => ({ ok: false })); toast(x.ok ? 'Reacción enviada' : (x.error || 'No se pudo reaccionar')) }; rc.appendChild(s) }); b.appendChild(rc) }
      box.appendChild(b)
    })
    box.scrollTop = box.scrollHeight
  }

  // ---------- arranque ----------
  drawHead(); draw()
  fetch('/api/me').then(r => r.json()).then(m => { if (m.ok && m.url) { meUrl = m.url; draw() } }).catch(() => {})
  reload()
  const sk = typeof socket !== 'undefined' ? socket : (typeof io === 'function' ? io() : null)
  if (sk) { sk.on('new_status', reloadSoon); sk.on('novedades_estado', reloadSoon); sk.on('chat_updated', ({ chatId }) => { if (String(chatId).endsWith('@newsletter')) reloadSoon() }) }
  setInterval(() => { if (!document.hidden) reload() }, 60000)
})()
