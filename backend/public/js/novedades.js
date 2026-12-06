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
  // ---------- canales: chat del canal, información y ajustes (estilo WhatsApp, por rol) ----------
  const cst = $('style'); cst.id = 'nv-ch-style'
  const WALL = "url(\"data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='170' height='170' viewBox='0 0 170 170' fill='none' stroke='#fff' stroke-opacity='.06' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='26' r='9'/><path d='M86 14l4 9 10 1-7.5 6.5 2.5 9.5-9-5.5-9 5.5 2.5-9.5L72 24l10-1z'/><path d='M134 22c9-7 19 2 12 11s-17 6-19 0'/><rect x='18' y='78' width='24' height='17' rx='4'/><path d='M66 98c6-13 12 13 18 0s12 13 18 0'/><circle cx='134' cy='92' r='6'/><path d='M30 138h16M38 130v16'/><path d='M92 132a10 10 0 1 0 14 9'/><path d='M136 134l10 10m0-10l-10 10'/><path d='M58 52l8 6-8 6'/><circle cx='112' cy='60' r='3'/></svg>") + "\")"
  cst.textContent = `
.nvc .nvc-hd{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 6px 8px 4px;background:var(--nvbg);border-bottom:1px solid #161b1f;flex-shrink:0}
.nvc .nvc-hd .who{flex:1;min-width:0;cursor:pointer;padding-left:6px}.nvc .nvc-hd .n{font-size:19.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nvc .nvc-hd .w{font-size:15px;color:var(--sub);margin-top:1px}
.nvc .nvc-hd .nv-si{margin-left:4px}
.nvc .nvc-chat{flex:1;overflow-y:auto;padding:8px 8px 18px;background-color:#0b141a;background-image:${WALL};background-size:170px 170px}
.nvc .nvc-pill{width:fit-content;max-width:92%;margin:10px auto;padding:7px 14px;border-radius:12px;background:#182229;color:#aebac1;font-size:15px;text-align:center;line-height:1.4}
.nvc .nvc-note{margin:12px 4px;padding:12px 14px;border-radius:12px;background:#111b21;color:#aebac1;font-size:15.5px;line-height:1.4;text-align:center;cursor:pointer}
.nvc .nvc-note svg{vertical-align:-4px;margin-right:6px}
.nvc .nvc-promo{margin:14px 4px;background:#111b21;border-radius:26px;padding:26px 14px 22px;text-align:center}
.nvc .nvc-promo .pa{position:relative;width:88px;height:88px;margin:0 auto 18px}.nvc .nvc-promo .nv-av{width:88px;height:88px}
.nvc .nvc-promo .cam{position:absolute;right:-6px;bottom:-4px;width:34px;height:34px;border-radius:50%;background:var(--gr);color:#08130c;border:3px solid #111b21;display:flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box}
.nvc .nvc-promo h4{margin:0 0 20px;font-size:22px;font-weight:500;line-height:1.3}
.nvc .nvc-pb{display:flex;align-items:center;justify-content:center;gap:12px;margin:10px 4px 0;padding:16px;border:2px solid #2a363e;border-radius:30px;color:var(--gr);font-size:19px;font-weight:500;cursor:pointer}.nvc .nvc-pb:active{background:#16222a}
.nvc .nvc-pw{margin:8px 0 2px}
.nvc .nvc-post{background:#202c33;border-radius:14px;padding:6px 6px 4px;min-width:min(92%,420px);width:fit-content;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box}.nvc .nvc-post.own{background:#005c4b}
.nvc .nvc-post img,.nvc .nvc-post video{display:block;width:min(100%,360px);max-height:460px;object-fit:cover;border-radius:10px;cursor:pointer}.nvc .nvc-post audio{width:min(70vw,300px)}
.nvc .nvc-post.stk{background:transparent;min-width:0}.nvc .nvc-post.stk img{width:min(46vw,180px);object-fit:contain;background:transparent}
.nvc .nvc-post .txt{padding:4px 8px 0;white-space:pre-wrap;font-size:19px;line-height:1.35}.nvc .nvc-post .txt a{color:#53bdeb}
.nvc .nvc-post .mt{display:flex;justify-content:flex-end;align-items:center;gap:5px;padding:2px 8px 2px;font-size:14px;color:rgba(233,237,239,.62)}.nvc .nvc-post .mt svg{display:block}
.nvc .nvc-act{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:4px 0 0 4px}
.nvc .nvc-fw{width:40px;height:30px;border-radius:15px;background:#202c33;color:#aebac1;display:flex;align-items:center;justify-content:center;cursor:pointer}
.nvc .nvc-rc{display:flex;align-items:center;gap:4px;height:30px;padding:0 10px;border-radius:15px;background:#202c33;font-size:15px;cursor:pointer;color:#e9edef}.nvc .nvc-rc.me{background:#0f3d33;outline:1px solid #21c063}
.nvc .nvc-rc.add{color:#aebac1;padding:0 9px}
.nvc .nvc-bar{display:flex;align-items:center;gap:8px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#0b141a;flex-shrink:0}
.nvc .nvc-bar .box{flex:1;min-width:0;background:#202c33;border-radius:26px;padding:0 16px}.nvc .nvc-bar textarea{width:100%;box-sizing:border-box;background:transparent;border:0;outline:0;resize:none;color:#e9edef;font-size:19px;padding:13px 0;max-height:120px;line-height:1.3;caret-color:var(--gr);font-family:inherit}
.nvc .nvc-bar .sd{width:54px;height:54px;border-radius:50%;border:0;background:var(--gr);color:#08130c;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
.nvc .nvc-bar.f{justify-content:space-around;background:#0b141a}.nvc .nvc-bar.f span{display:flex;align-items:center;gap:8px;color:var(--gr);font-size:16px;padding:10px 14px;cursor:pointer}
.nvc-rp{position:fixed;z-index:2400;display:flex;gap:2px;padding:6px 8px;border-radius:30px;background:#1f2c34;box-shadow:0 6px 24px rgba(0,0,0,.6);font-size:30px;animation:nvPop .12s ease-out}@keyframes nvPop{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}
.nvc-rp span{padding:2px 6px;cursor:pointer}.nvc-eg{display:grid;grid-template-columns:repeat(7,1fr);padding:8px;font-size:30px;text-align:center}.nvc-eg span{padding:8px 0;cursor:pointer}
.nvi{overflow-y:auto}.nvi .top{display:flex;justify-content:space-between;padding:calc(8px + env(safe-area-inset-top)) 6px 0;position:sticky;top:0;z-index:2;background:linear-gradient(var(--nvbg) 60%,transparent)}
.nvi .hero{text-align:center;padding:0 12px 18px}.nvi .hero .nv-av{width:190px;height:190px;margin:0 auto;background-color:#6b7c85 !important;color:#e9edef !important}
.nvi .hero h2{margin:14px 0 2px;font-size:28px;font-weight:600}.nvi .hero .sub{font-size:19px;color:var(--sub)}
.nvi .acts{display:flex;justify-content:center;gap:16px;margin-top:18px}.nvi .acts div{width:100px;text-align:center;cursor:pointer;font-size:14.5px}.nvi .acts .c{width:100px;height:62px;border-radius:31px;background:#1d2327;margin:0 auto 8px;display:flex;align-items:center;justify-content:center}.nvi .acts div:active .c{filter:brightness(1.4)}
.nvi .blk{border-top:8px solid #0e1519;padding:16px 22px}.nvi .blk .d{font-size:19px;white-space:pre-wrap;overflow-wrap:anywhere}.nvi .blk .m{font-size:17px;color:var(--sub);margin-top:6px}
.nvi .st h5{margin:0 0 14px;font-size:16.5px;font-weight:600;color:var(--sub);display:flex;align-items:center;gap:8px}.nvi .st .bx{display:flex;gap:12px}.nvi .st .bx div{flex:1;border:1px solid #232d33;border-radius:16px;padding:16px 18px;color:#5d6b73;font-size:16px;line-height:1.3}.nvi .st .bx b{display:block;font-size:20px;letter-spacing:3px;margin-bottom:8px;font-weight:400}.nvi .st p{margin:16px 0 0;color:var(--sub);font-size:16.5px;line-height:1.4}
.nvi .rw{display:flex;align-items:center;gap:22px;padding:15px 22px;cursor:pointer;min-height:54px;box-sizing:border-box}.nvi .rw:active{background:#141c21}.nvi .rw .i{width:34px;display:flex;justify-content:center;color:#aab3b9;flex-shrink:0}.nvi .rw .tx{flex:1;min-width:0}.nvi .rw .t{font-size:19.5px}.nvi .rw .s{font-size:16px;color:var(--sub);margin-top:3px;line-height:1.35}
.nvi .rw.gr .t,.nvi .rw.gr .i{color:var(--gr)}.nvi .rw.rd .t,.nvi .rw.rd .i{color:#f0536a}
.nvi .rw .cg{width:50px;height:50px;border-radius:50%;background:var(--gr);color:#08130c;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-left:-8px;margin-right:-8px}
.nvi .rw .own{border:1px solid #1d6b4b;color:#2fd37a;background:#0f2e24;border-radius:6px;padding:3px 9px;font-size:14px}
.nvi .fh{display:flex;justify-content:space-between;align-items:center;padding:16px 22px 4px;color:var(--sub);font-size:17px}
.nvi .foot{padding:14px 32px;text-align:center;color:var(--sub);font-size:16px;line-height:1.4}.nvi .sep{height:8px;background:#0e1519}
.nvi .sw{width:60px;height:36px;border-radius:18px;border:2px solid #8d979e;box-sizing:border-box;background:#1d2327;display:flex;align-items:center;padding:0 4px;flex-shrink:0}.nvi .sw i{width:22px;height:22px;border-radius:50%;background:#8d979e;transition:.15s}.nvi .sw.on{background:#0f5a34;border-color:var(--gr)}.nvi .sw.on i{transform:translateX(24px);background:var(--gr)}`
  document.head.appendChild(cst)

  const CI = {
    fwd: S('<path d="M15 5l5 5-5 5"/><path d="M4 19v-3a6 6 0 0 1 6-6h10"/>', 24, 1.9), share: S('<circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 10.7l7.4-3.8M8.3 13.3l7.4 3.8"/>', 24, 1.9),
    link: S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>', 26, 2.1), bell: S('<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.6 2H4.4z"/><path d="M10 21.2a2.2 2.2 0 0 0 4 0"/>', 24, 1.8),
    globe: S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>', 24, 1.7),
    gear: S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 24, 1.6),
    warn: S('<path d="M12 3.5L2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.01"/>', 24, 1.8), addp: S('<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c0-3.6 3-5.6 6.5-5.6 1.4 0 2.6.3 3.6.8"/><path d="M18 14v6M15 17h6"/>', 26, 2),
    arrow: S('<path d="M4 12h16M13 5l7 7-7 7"/>', 24, 2), thumb: S('<path d="M10 15H5.5a1.5 1.5 0 0 1-1.4-2l2.2-6A2 2 0 0 1 8.2 6H17v9l-3.5 5.5a1.6 1.6 0 0 1-3-.9z"/><path d="M17 6h3v9h-3"/>', 24, 1.8),
    eye: S('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 17, 2), tick: S('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 17, 2.4),
    cam: S('<path d="M4 8a2 2 0 0 1 2-2h1.2l1-1.6h5.6l1 1.6H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.2"/>', 18, 2), bc: S('<circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 5.4a9.4 9.4 0 0 1 0 13.2"/>', 20, 1.9),
    smile: S('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9 9.8h.01M15 9.8h.01"/>', 20, 1.8), sendi: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.2 15 12 3.4 13.8z"/></svg>',
    chan: '<svg viewBox="0 0 24 24" width="56%" height="56%" fill="currentColor"><path d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17H9l-4.5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4z" transform="translate(0 -1)"/><circle cx="12" cy="10" r="1.7" fill="#6b7c85"/><path d="M8.6 7.2a4.8 4.8 0 0 0 0 5.6M15.4 7.2a4.8 4.8 0 0 1 0 5.6" stroke="#6b7c85" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'
  }
  const QUICK = ['👍', '❤️', '😂', '😮', '😢', '🙏']
  const MORE = '😀 😃 😄 😁 😆 😅 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😜 🤩 🥳 😎 😏 😔 😭 😤 😡 🥺 😱 🤔 🙄 🤗 🤝 👏 🙌 💪 👀 🔥 ✨ 🎉 💯 🧡 💛 💚 💙 💜 🖤 💔 ⚽ 🎮 🎵 📸 🚀 🌎 🌙 ☀️ ⭐ 🍕 🍺 🐶 🐱 🦁 🌹 🇺🇾 🇦🇷 🇧🇷'.split(' ')
  const linkify = t => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
  const copyText = async t => { try { await navigator.clipboard.writeText(t); return true } catch (e) { return false } }
  const unsupported = (t, m) => dialog(t, m, [['Entendido']])

  async function openChannel(c) {
    const st = { id: c.id, name: c.name, picture: c.picture, posts: [], isAdmin: false, isOwner: false, muted: false, subscribers: null, link: '', description: '', createdAt: null, adminCount: null, reactionCodes: null, loaded: false, q: '', searching: false }
    const el = $('div', 'nv-scr nvc', '<div class="nvc-hd"></div><div class="nvc-chat"></div><div class="nvc-bar" style="display:none"></div>')
    document.body.appendChild(el)
    const off = () => { sk && sk.off && sk.off('novedades_canal', onUpd) }
    const onUpd = d => { if (d && d.id === st.id) load() }
    push(() => { off(); el.remove(); reload() }); if (sk) sk.on('novedades_canal', onUpd)
    const hd = el.querySelector('.nvc-hd'), chat = el.querySelector('.nvc-chat'), bar = el.querySelector('.nvc-bar')
    const chAv = size => { const a = avatar(st.id, size, null, st.picture); if (!st.picture) { a.innerHTML = CI.chan; a.style.backgroundColor = '#6b7c85'; a.style.color = '#e9edef' } return a }
    const fol = () => st.subscribers != null ? st.subscribers + (st.subscribers === 1 ? ' seguidor' : ' seguidores') : 'Canal'
    const shareLink = async () => { if (!st.link) return toast('Este canal no tiene enlace disponible'); if (navigator.share) { try { await navigator.share({ title: st.name, url: st.link }); return } catch (e) { if (e && e.name === 'AbortError') return } } toast((await copyText(st.link)) ? 'Enlace copiado' : 'No se pudo copiar el enlace') }
    const copyLink = async () => { if (!st.link) return toast('Este canal no tiene enlace disponible'); toast((await copyText(st.link)) ? 'Enlace copiado' : 'No se pudo copiar el enlace') }
    const waShare = t => window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank')
    const toggleMute = async () => { const r = await post('/api/novedades/canal/silenciar', { id: st.id, mute: !st.muted }).catch(() => ({ ok: false, error: 'Error de conexión' })); if (r.ok) { st.muted = r.muted; toast(st.muted ? 'Canal silenciado' : 'Notificaciones activadas'); drawAll() } else toast(r.error || 'No se pudo cambiar') }
    const unfollow = () => dialog('¿Dejar de seguir «' + st.name + '»?', 'Dejarás de recibir sus publicaciones.', [['Cancelar'], ['Dejar de seguir', async () => { const r = await post('/api/novedades/canales/dejar', { id: st.id }).catch(() => ({ ok: false, error: 'Error de conexión' })); if (r.ok) { toast('Dejaste de seguir el canal'); pop() } else toast(r.error || 'No se pudo') }, true]])
    const typed = (title, msg, expected, run) => { const i = $('input', 'nv-in'); i.placeholder = expected; dialog(title, msg + '\n\nPara confirmar, escribe el nombre del canal: «' + expected + '».', [['Cancelar'], ['Confirmar', () => { if (i.value.trim() !== expected.trim()) { toast('El nombre no coincide'); return false } run(i.value.trim()) }, true]], i); setTimeout(() => i.focus(), 80) }
    const edit = (title, label, value, multi, save) => { const i = $(multi ? 'textarea' : 'input', 'nv-in'); i.value = value || ''; i.placeholder = label; i.maxLength = multi ? 2048 : 100; if (multi) { i.rows = 4; i.style.resize = 'none' } dialog(title, '', [['Cancelar'], ['Guardar', async () => { const r = await save(i.value); if (r && r.ok) { toast('Guardado'); await load() } else toast((r && r.error) || 'No se pudo guardar') }]], i); setTimeout(() => i.focus(), 80) }
    const patch = b => post('/api/novedades/canal/editar', { id: st.id, ...b }).catch(() => ({ ok: false, error: 'Error de conexión' }))
    const pickPhoto = () => { const f = $('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = async () => { const fl = f.files[0]; if (!fl) return; try { toast('Subiendo foto…'); const u = await new Promise((ok, no) => { const url = URL.createObjectURL(fl), im = new Image(); im.onload = () => { const s = Math.min(im.width, im.height), k = Math.min(1, 640 / s), cv = document.createElement('canvas'); cv.width = cv.height = Math.round(s * k); cv.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); ok(cv.toDataURL('image/jpeg', 0.88)) }; im.onerror = no; im.src = url }); const r = await patch({ picture: u }); if (r.ok) { toast('Foto actualizada'); load() } else toast(r.error || 'No se pudo cambiar la foto') } catch (e) { toast('No se pudo leer la imagen') } }; f.click() }

    function drawHd() {
      hd.innerHTML = ''
      if (st.searching) { const b = $('span', 'nv-ib', IC.back); b.onclick = () => { st.searching = false; st.q = ''; drawHd(); drawPosts() }; const i = $('input', 'nv-si'); i.placeholder = 'Buscar'; i.value = st.q; i.oninput = () => { st.q = i.value; drawPosts() }; hd.append(b, i); setTimeout(() => i.focus(), 40); return }
      const b = $('span', 'nv-ib', IC.back); b.onclick = pop
      const who = $('div', 'who', '<div class="n"></div><div class="w"></div>'); who.querySelector('.n').textContent = st.name; who.querySelector('.w').textContent = fol(); who.onclick = openInfo
      hd.append(b, chAv(46), who)
      if (st.link) { const l = $('span', 'nv-ib', CI.link); l.setAttribute('aria-label', 'Compartir enlace'); l.onclick = shareLink; hd.appendChild(l) }
      const m = $('span', 'nv-ib', IC.dots); m.onclick = () => menu(m); hd.appendChild(m)
    }
    function menu(anchor) {
      const rows = [['Información del canal', openInfo], ['Buscar', () => { st.searching = true; drawHd() }], [st.muted ? 'Activar notificaciones' : 'Silenciar notificaciones', toggleMute]]
      if (st.isAdmin) rows.push(['Ajustes del canal', openSettings]); rows.push(['Copiar enlace', copyLink], ['Compartir', shareLink])
      if (!st.isOwner) rows.push(['Dejar de seguir', unfollow])
      const d = $('div', 'nv-dim nv-clear', '<div class="nv-menu"></div>'); rows.forEach(([l, f]) => { const r = $('div', 'nv-mi'); r.textContent = l; r.onclick = () => { d.remove(); f() }; d.firstChild.appendChild(r) }); d.onclick = e => { if (e.target === d) d.remove() }; document.body.appendChild(d)
    }
    function day(ts) { return new Date(ts).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) }
    function dayLabel(ts) { const d = new Date(ts), n = new Date(), y = new Date(n); y.setDate(y.getDate() - 1); return d.toDateString() === n.toDateString() ? 'Hoy' : d.toDateString() === y.toDateString() ? 'Ayer' : day(ts) }
    function drawPosts() {
      chat.innerHTML = ''
      const q = norm(st.q), list = st.posts.filter(p => !q || norm(p.text).includes(q))
      if (!q) {
        const t0 = st.createdAt || (st.posts[0] && st.posts[0].ts); if (t0) { const p = $('div', 'nvc-pill'); p.textContent = dayLabel(t0); chat.appendChild(p) }
        const n = $('div', 'nvc-note', CI.bc + '<span></span>'); n.lastChild.textContent = 'Este canal es público y visible para cualquiera, incluido WhatsApp. ' + (st.isAdmin ? 'Tu perfil y número de teléfono tienen más privacidad.' : 'Los datos personales de sus administradores tienen más privacidad.') + ' Toca para obtener más información.'
        n.onclick = () => unsupported('Canal público', 'Cualquier persona puede encontrar este canal y ver sus publicaciones. El teléfono del administrador no se muestra a los seguidores.'); chat.appendChild(n)
        if (st.isOwner && st.createdAt) { const p = $('div', 'nvc-pill'); p.textContent = 'Creaste este canal, ' + st.name + '.'; chat.appendChild(p) }
        if (st.isAdmin && !localStorage.getItem('chPromo:' + st.id)) {
          const pr = $('div', 'nvc-promo', '<div class="pa"></div><h4></h4><div class="b1 nvc-pb"><span></span></div><div class="b2 nvc-pb"><span></span></div>')
          const pa = pr.querySelector('.pa'); pa.appendChild(chAv(88)); const cam = $('span', 'cam', CI.cam); cam.setAttribute('aria-label', 'Cambiar foto'); cam.onclick = pickPhoto; pa.appendChild(cam)
          pr.querySelector('h4').textContent = 'Aumenta los seguidores de "' + st.name + '"'
          const b1 = pr.querySelector('.b1'); b1.insertAdjacentHTML('afterbegin', S('<circle cx="11" cy="13" r="7"/><circle cx="11" cy="13" r="3.2"/><path d="M19 2.5v4M17 4.5h4"/>', 24, 1.9)); b1.lastChild.textContent = 'Compartir en mi estado'
          b1.onclick = () => { if (!st.link) return toast('Este canal no tiene enlace disponible'); dialog('Compartir en tu estado', 'Se publicará un estado de texto con el enlace del canal para ' + privTxt() + '.', [['Cancelar'], ['Publicar', async () => { const r = await post('/api/novedades/publicar', { text: 'Sigue mi canal «' + st.name + '»\n' + st.link, color: '#128c7e' }).catch(() => ({ ok: false, error: 'Error de conexión' })); toast(r.ok ? 'Estado publicado' : (r.error || 'No se pudo publicar')); if (r.ok) reload() }]]) }
          const b2 = pr.querySelector('.b2'); b2.insertAdjacentHTML('afterbegin', IC.plus); b2.lastChild.textContent = 'Invitar a administradores'
          b2.onclick = () => unsupported('Invitar a administradores', 'Baileys no incluye la función de invitar administradores a un canal. Puedes hacerlo desde la app de WhatsApp en tu teléfono (Información del canal → Invitar a administradores).')
          chat.appendChild(pr)
        }
      }
      let last = ''
      if (!list.length) { const e = $('div', 'nvc-pill'); e.textContent = q ? 'No hay publicaciones que coincidan' : (st.loaded ? 'Aún no hay publicaciones. Solo se muestran las que llegan con el bot conectado.' : 'Cargando…'); chat.appendChild(e) }
      list.forEach(p => { const dd = new Date(p.ts).toDateString(); if (dd !== last && last) { const pl = $('div', 'nvc-pill'); pl.textContent = dayLabel(p.ts); chat.appendChild(pl) } last = dd; chat.appendChild(postEl(p)) })
      if (!q && !st.searching) setTimeout(() => { chat.scrollTop = chat.scrollHeight }, 0)
    }
    function postEl(p) {
      const w = $('div', 'nvc-pw'), b = $('div', 'nvc-post' + (st.isAdmin ? ' own' : '') + (p.type === 'sticker' ? ' stk' : ''))
      if (p.mediaUrl) { const m = p.type === 'video' ? $('video') : p.type === 'audio' ? $('audio') : $('img'); m.src = p.mediaUrl; if (p.type === 'video' || p.type === 'audio') { m.controls = true; m.playsInline = true } else m.onclick = () => window.open(p.mediaUrl, '_blank'); b.appendChild(m) }
      if (p.text) { const t = $('div', 'txt'); t.innerHTML = linkify(p.text); b.appendChild(t) }
      const mt = $('div', 'mt'); if (st.isAdmin && p.views != null) mt.insertAdjacentHTML('beforeend', CI.eye + '<span>' + p.views + '</span><span>•</span>')
      mt.insertAdjacentHTML('beforeend', '<span>' + hm(p.ts) + '</span>'); if (st.isAdmin && p.fromMe) mt.insertAdjacentHTML('beforeend', CI.tick); b.appendChild(mt); w.appendChild(b)
      const act = $('div', 'nvc-act'), fw = $('span', 'nvc-fw', CI.fwd); fw.setAttribute('aria-label', 'Reenviar publicación'); fw.onclick = () => waShare((p.text ? p.text + '\n' : '') + (st.link || '')); act.appendChild(fw)
      const mine = p.serverId ? localStorage.getItem('chReact:' + st.id + ':' + p.serverId) : null
      Object.entries(p.reactions || {}).sort((a, b) => b[1] - a[1]).forEach(([e, n]) => { const r = $('span', 'nvc-rc' + (mine === e ? ' me' : '')); r.textContent = e + ' ' + n; r.onclick = () => react(p, e); act.appendChild(r) })
      const mm = mine
      if (mm && !(p.reactions || {})[mm]) { const r = $('span', 'nvc-rc me'); r.textContent = mm + ' 1'; r.onclick = () => react(p, mm); act.appendChild(r) }
      const add = $('span', 'nvc-rc add', CI.smile); add.setAttribute('aria-label', 'Reaccionar'); add.onclick = ev => reactPicker(p, add); act.appendChild(add)
      w.appendChild(act); return w
    }
    function reactPicker(p, anchor) {
      if (!p.serverId || !caps.react) return toast('No se puede reaccionar a esta publicación')
      if (st.reactionCodes === 'NONE') return toast('Este canal no admite reacciones')
      document.querySelectorAll('.nvc-rp').forEach(x => x.remove())
      const bx = $('div', 'nvc-rp'), r = anchor.getBoundingClientRect(); bx.style.left = Math.max(8, Math.min(r.left, innerWidth - 8 - 6 * 46 - 60)) + 'px'; bx.style.top = Math.max(60, r.top - 62) + 'px'
      QUICK.forEach(e => { const s = $('span'); s.textContent = e; s.onclick = () => { bx.remove(); react(p, e) }; bx.appendChild(s) })
      if (st.reactionCodes !== 'BASIC') { const mo = $('span'); mo.innerHTML = IC.plus.replace('width="20"', 'width="26"').replace('height="20"', 'height="26"'); mo.style.cssText = 'display:flex;align-items:center;color:#aebac1'; mo.onclick = () => { bx.remove(); sheet('Reaccionar', (rows, d) => { const g = $('div', 'nvc-eg'); MORE.forEach(e => { const s = $('span'); s.textContent = e; s.onclick = () => { d.remove(); react(p, e) }; g.appendChild(s) }); rows.appendChild(g) }) }; bx.appendChild(mo) }
      document.body.appendChild(bx); const away = ev => { if (!bx.contains(ev.target)) { bx.remove(); document.removeEventListener('pointerdown', away, true) } }; setTimeout(() => document.addEventListener('pointerdown', away, true), 0)
    }
    async function react(p, emoji) {
      const key = 'chReact:' + st.id + ':' + p.serverId, prev = localStorage.getItem(key), removing = prev === emoji
      const r = await post('/api/novedades/canales/reaccionar', { id: st.id, serverId: p.serverId, emoji: removing ? '' : emoji }).catch(() => ({ ok: false, error: 'Error de conexión' }))
      if (!r.ok) return toast(r.error || 'No se pudo reaccionar')
      p.reactions = p.reactions || {}
      if (prev && p.reactions[prev]) { p.reactions[prev]--; if (p.reactions[prev] <= 0) delete p.reactions[prev] }
      if (removing) localStorage.removeItem(key); else { p.reactions[emoji] = (p.reactions[emoji] || 0) + 1; try { localStorage.setItem(key, emoji) } catch (e) {} }
      drawPosts()
    }
    function drawBar() {
      bar.innerHTML = ''; bar.style.display = 'flex'; bar.classList.toggle('f', !st.isAdmin)
      if (st.isAdmin) {
        bar.innerHTML = '<div class="box"><textarea rows="1" placeholder="Escribe algo"></textarea></div><button class="sd" aria-label="Publicar">' + CI.sendi + '</button>'
        const ta = bar.querySelector('textarea'), sd = bar.querySelector('.sd'); let busy = false
        ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px' }
        sd.onclick = async () => { const t = ta.value.trim(); if (!t || busy) return; busy = true; sd.style.opacity = .5; const r = await post('/api/novedades/canal/publicar', { id: st.id, text: t }).catch(() => ({ ok: false, error: 'Error de conexión' })); busy = false; sd.style.opacity = 1; if (r.ok) { ta.value = ''; ta.style.height = 'auto'; load() } else toast(r.error || 'No se pudo publicar') }
      } else {
        const a = $('span', '', (st.muted ? CI.bell : CI.bell) + '<span></span>'); a.lastChild.textContent = st.muted ? 'Activar notificaciones' : 'Silenciar'; a.onclick = toggleMute
        const b = $('span', '', CI.share + '<span>Compartir</span>'); b.onclick = shareLink; bar.append(a, b)
      }
    }
    function drawAll() { drawHd(); drawPosts(); drawBar() }

    // ---- información del canal ----
    function openInfo() {
      const v = $('div', 'nv-scr nvi', ''); document.body.appendChild(v); st.infoEl = v; push(() => { v.remove(); st.infoEl = null })
      const paint = () => {
        const keep = v.scrollTop; v.innerHTML = ''
        const top = $('div', 'top'), bk = $('span', 'nv-ib', IC.back); bk.onclick = pop; const mm = $('span', 'nv-ib', IC.dots); mm.onclick = () => menu(mm); top.append(bk, mm); v.appendChild(top)
        const hero = $('div', 'hero', '<div class="av"></div><h2></h2><div class="sub"></div><div class="acts"></div>')
        const av = chAv(190); hero.querySelector('.av').replaceWith(av)
        hero.querySelector('h2').textContent = st.name; hero.querySelector('.sub').textContent = 'Canal • ' + fol()
        ;[[CI.fwd, 'Reenviar', () => { if (!st.link) return toast('Este canal no tiene enlace disponible'); waShare(st.name + '\n' + st.link) }], [CI.share, 'Compartir', shareLink], [IC.search, 'Buscar', () => { pop(); st.searching = true; drawHd() }]].forEach(([ic, l, f]) => { const b = $('div', '', '<div class="c">' + ic + '</div><div></div>'); b.lastChild.textContent = l; b.onclick = f; hero.querySelector('.acts').appendChild(b) })
        v.appendChild(hero)
        const d = $('div', 'blk', '<div class="d"></div><div class="m"></div>'); d.querySelector('.d').textContent = st.description || 'Sin descripción'; if (!st.description) d.querySelector('.d').style.color = 'var(--sub)'
        if (st.createdAt) d.querySelector('.m').textContent = 'Se creó ' + dayLabel(st.createdAt).toLowerCase() + ' a las ' + hm(st.createdAt); else d.querySelector('.m').remove(); v.appendChild(d)
        const s = $('div', 'blk st', '<h5>Estadísticas de los últimos 30 días</h5><div class="bx"><div><b>— —</b>Cuentas alcanzadas</div><div><b>— —</b>Cantidad neta de seguidores nuevos</div></div><p></p>'); s.querySelector('p').textContent = 'Las estadísticas no están disponibles en el panel: Baileys no las ofrece. Consúltalas en la app de WhatsApp en tu teléfono.'; v.appendChild(s)
        const row = (ic, t, sub, f, cls, right) => { const r = $('div', 'rw ' + (cls || ''), '<span class="i">' + ic + '</span><div class="tx"><div class="t"></div><div class="s"></div></div>'); r.querySelector('.t').textContent = t; if (sub) r.querySelector('.s').textContent = sub; else r.querySelector('.s').remove(); if (right) r.appendChild(right); r.onclick = f; v.appendChild(r); return r }
        v.appendChild($('div', 'sep'))
        const sw = $('span', 'sw' + (st.muted ? '' : ' on'), '<i></i>'); row(CI.bell, 'Notificaciones', st.muted ? 'Silenciadas' : 'Activadas', toggleMute, '', sw)
        v.appendChild($('div', 'sep'))
        row(CI.globe, 'Canal público', 'Todos podrán ver lo que compartas, excepto tu número de teléfono. Toca para obtener más información.', () => unsupported('Canal público', 'Cualquier persona puede encontrar este canal y ver sus publicaciones. El teléfono del administrador no se muestra a los seguidores.'))
        if (st.isAdmin) { row(CI.gear, 'Ajustes del canal', '', openSettings); row(CI.warn, 'Alertas del canal', '', () => unsupported('Alertas del canal', 'Baileys no incluye la configuración de alertas del canal. Puedes cambiarla desde la app de WhatsApp en tu teléfono.')) }
        v.appendChild($('div', 'sep'))
        const fh = $('div', 'fh', '<span></span>'); fh.firstChild.textContent = fol(); const sc = $('span', 'nv-ib', IC.search); sc.style.color = 'var(--sub)'; sc.onclick = () => unsupported('Seguidores', 'WhatsApp no entrega la lista de seguidores a Baileys, así que no se puede buscar entre ellos.'); fh.appendChild(sc); v.appendChild(fh)
        if (st.isAdmin) {
          row('', 'Invitar seguidores', '', () => { if (!st.link) return toast('Este canal no tiene enlace disponible'); waShare('Sigue mi canal «' + st.name + '»\n' + st.link) }).querySelector('.i').innerHTML = '<span class="cg">' + CI.addp + '</span>'
          row('', 'Invitar a administradores', '', () => unsupported('Invitar a administradores', 'Baileys no incluye la función de invitar administradores. Puedes hacerlo desde la app de WhatsApp en tu teléfono.')).querySelector('.i').innerHTML = '<span class="cg">' + IC.plus.replace('width="20"', 'width="26"').replace('height="20"', 'height="26"') + '</span>'
        }
        const lk = row('', 'Enlace del canal', '', () => { if (!st.link) return toast('Este canal no tiene enlace disponible'); sheet('Enlace del canal', (rows, dd) => { const x = $('div', 'nv-sr', '<span class="t"></span>'); x.firstChild.textContent = st.link; x.firstChild.style.cssText = 'color:#53bdeb;word-break:break-all;white-space:normal'; rows.appendChild(x); [['Copiar enlace', copyLink], ['Compartir', shareLink]].forEach(([l, f]) => { const r = $('div', 'nv-sr', '<span class="t"></span>'); r.firstChild.textContent = l; r.onclick = () => { dd.remove(); f() }; rows.appendChild(r) }) }) }); lk.querySelector('.i').innerHTML = '<span class="cg">' + CI.link + '</span>'
        if (st.isOwner) { const own = $('span', 'own'); own.textContent = 'Propietario'; const r = row(IC.person.replace('width="54%"', 'width="22"').replace('height="54%"', 'height="22"'), 'Tú', 'No eres visible para los seguidores.', () => {}, '', own); r.querySelector('.i').innerHTML = '<span class="nv-av" style="width:50px;height:50px;background:#3b2f20;color:#e8b64d;margin-left:-8px;margin-right:-8px;display:flex;align-items:center;justify-content:center">' + IC.person + '</span>' }
        row(CI.globe, 'Traducir mensajes', '', () => unsupported('Traducir mensajes', 'Baileys no incluye la traducción de mensajes de canales; esta función solo existe en la app de WhatsApp.'), '', $('span', 'sw', '<i></i>'))
        const ft = $('div', 'foot'); ft.textContent = 'Solo puedes ver seguidores individuales que tengas guardados entre tus contactos.'; v.appendChild(ft); v.appendChild($('div', 'sep'))
        if (st.isOwner) {
          row(CI.arrow, 'Transferir propiedad', '', transfer, 'gr'); row(IC.trash.replace('width="24"', 'width="24"'), 'Eliminar canal', '', () => typed('Eliminar canal', 'Se eliminará el canal y todas sus publicaciones. No se puede deshacer.', st.name, async c => { const r = await post('/api/novedades/canal/eliminar', { id: st.id, confirm: c }).catch(() => ({ ok: false, error: 'Error de conexión' })); if (r.ok) { toast('Canal eliminado'); const n = layers.length; while (layers.length) { const f = layers.pop(); f && f() } history.go(-n) } else toast(r.error || 'No se pudo eliminar') }), 'rd')
        } else row(CI.thumb, 'Dejar de seguir', '', unfollow, 'rd')
        row(CI.thumb, 'Reportar canal', '', () => unsupported('Reportar canal', 'Baileys no incluye la función de reportar canales. Puedes reportarlo desde la app de WhatsApp (Información del canal → Reportar canal).'), 'rd')
        v.appendChild($('div', 'foot')); v.scrollTop = keep
      }
      v._paint = paint; paint()
    }
    function transfer() {
      get('/api/novedades/privacidad').then(p => { const cs = p.contacts || []; if (!cs.length) return toast('No hay contactos en el panel para transferir la propiedad')
        sheet('Transferir propiedad a…', (rows, d) => cs.forEach(c => { const r = $('div', 'nv-sr', '<span class="t"></span>'); r.firstChild.textContent = c.name; r.onclick = () => { d.remove(); typed('Transferir propiedad', 'El nuevo propietario podrá administrar y eliminar el canal. Pasarás a ser administrador.', st.name, async cf => { const x = await post('/api/novedades/canal/transferir', { id: st.id, to: c.id, confirm: cf }).catch(() => ({ ok: false, error: 'Error de conexión' })); if (x.ok) { toast('Propiedad transferida'); load() } else toast(x.error || 'No se pudo transferir') }) }; rows.appendChild(r) })) }).catch(() => toast('No se pudieron cargar los contactos'))
    }
    // ---- ajustes del canal (solo administradores; el servidor lo vuelve a comprobar) ----
    function openSettings() {
      if (!st.isAdmin) return
      const v = $('div', 'nv-scr nvi', ''); document.body.appendChild(v); st.setEl = v; push(() => { v.remove(); st.setEl = null })
      const paint = () => {
        v.innerHTML = ''; const top = $('div', 'top'), bk = $('span', 'nv-ib', IC.back); bk.onclick = pop; top.appendChild(bk); const t = $('div', 'n'); t.textContent = 'Ajustes del canal'; t.style.cssText = 'flex:1;font-size:21px;padding:10px 8px'; top.appendChild(t); v.appendChild(top)
        const row = (t, sub, f) => { const r = $('div', 'rw', '<div class="tx"><div class="t"></div><div class="s"></div></div>'); r.querySelector('.t').textContent = t; r.querySelector('.s').textContent = sub || ''; if (!sub) r.querySelector('.s').remove(); r.onclick = f; v.appendChild(r) }
        row('Nombre', st.name, () => edit('Nombre del canal', 'Nombre', st.name, false, val => patch({ name: val })))
        row('Descripción', st.description || 'Sin descripción', () => edit('Descripción', 'Descripción', st.description, true, val => patch({ description: val })))
        row('Foto del canal', 'Cambiar o quitar', () => sheet('Foto del canal', (rows, d) => [['Cambiar foto', pickPhoto], ['Quitar foto', async () => { const r = await patch({ removePicture: true }); if (r.ok) { toast('Foto eliminada'); load() } else toast(r.error || 'No se pudo quitar la foto') }]].forEach(([l, f]) => { const x = $('div', 'nv-sr', '<span class="t"></span>'); x.firstChild.textContent = l; x.onclick = () => { d.remove(); f() }; rows.appendChild(x) })))
        row('Enlace del canal', st.link || 'No disponible', () => st.link ? copyLink() : toast('Este canal no tiene enlace disponible'))
        row('Administradores', st.adminCount != null ? st.adminCount + ' administrador' + (st.adminCount === 1 ? '' : 'es') : 'No disponible', () => unsupported('Administradores', 'Baileys solo informa cuántos administradores hay: no permite verlos, invitarlos ni quitarlos. Gestiónalos desde la app de WhatsApp en tu teléfono.'))
      }
      v._paint = paint; paint()
    }
    async function load() {
      const r = await get('/api/novedades/canal/' + encodeURIComponent(st.id)).catch(() => ({ ok: false }))
      if (!r.ok) { if (!st.loaded) { chat.innerHTML = '<div class="nv-empty">No se pudo cargar el canal</div>' } return }
      Object.assign(st, r, { loaded: true })
      drawAll(); if (st.infoEl) st.infoEl._paint(); if (st.setEl) st.setEl._paint()
    }
    drawAll(); load()
  }

  // ---------- arranque ----------
  drawHead(); draw()
  fetch('/api/me').then(r => r.json()).then(m => { if (m.ok && m.url) { meUrl = m.url; draw() } }).catch(() => {})
  reload()
  const sk = typeof socket !== 'undefined' ? socket : (typeof io === 'function' ? io() : null)
  if (sk) { sk.on('new_status', reloadSoon); sk.on('novedades_estado', reloadSoon); sk.on('chat_updated', ({ chatId }) => { if (String(chatId).endsWith('@newsletter')) reloadSoon() }) }
  setInterval(() => { if (!document.hidden) reload() }, 60000)
})()
