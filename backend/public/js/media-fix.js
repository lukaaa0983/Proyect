// Presentación de stickers, fotos y vídeos con texto estilo WhatsApp.
// No modifica ui.js (buildMediaElement/ViewOnce): etiqueta las burbujas ya dibujadas y las estiliza con CSS.
;(function () {
  'use strict'
  if (window.__pgMedia || typeof messagesEl === 'undefined') return
  window.__pgMedia = true

  const st = document.createElement('style'); st.id = 'pg-media-style'
  st.textContent = `
#messages{overflow-x:hidden}
.bubble{overflow-wrap:anywhere}
.bubble .msg-body{overflow-wrap:anywhere;word-break:normal}
/* ---- stickers: sin burbuja, tamaño de WhatsApp, transparencia y animación (<img> nativo) ---- */
.bubble.pg-sticker .msg-body img{width:min(46vw,180px) !important;height:auto !important;max-width:none !important;max-height:none !important;display:block;object-fit:contain;background:transparent !important;border:0 !important;border-radius:0 !important;cursor:pointer}
.bubble.pg-sticker:not(.pg-quoted){background:transparent !important;box-shadow:none !important;border:0 !important;padding:0 !important;min-width:0 !important}
.bubble.pg-sticker:not(.pg-quoted)::before,.bubble.pg-sticker:not(.pg-quoted)::after{display:none !important}
.bubble.pg-sticker:not(.pg-quoted) .msg-time{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.5);color:#fff !important;border-radius:10px;padding:1px 7px;margin:0 !important;line-height:1.5}
.bubble.pg-sticker.pg-quoted .msg-body{padding-top:4px}
/* ---- fotos y vídeos: la burbuja mide lo que mide el medio, el texto va debajo y se ajusta a ese ancho ---- */
.bubble.pg-media{width:fit-content;min-width:0;padding:3px !important;max-width:100%}
.bubble.pg-media .msg-body{display:table;max-width:100%;line-height:normal}
.bubble.pg-img .msg-body img.msg-img,.bubble.pg-vid .msg-body video{display:block;width:min(70vw,320px) !important;height:auto !important;max-width:none !important;max-height:min(62vh,460px) !important;object-fit:cover;border-radius:9px;background:#000;cursor:pointer}
.bubble.pg-vid .msg-body video{object-fit:contain}
.bubble.pg-media .pg-capt{display:table-caption;caption-side:bottom;margin:0 !important;padding:6px 8px 0;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}
.bubble.pg-media .reply-quote{width:0;min-width:100%;box-sizing:border-box;margin:2px 2px 4px}
.bubble.pg-media .msg-meta{padding:2px 6px 3px}
.bubble.pg-media.pg-cap .msg-time{padding:0 8px 2px}
/* foto/vídeo sin texto: la hora va sobre la imagen */
.bubble.pg-media:not(.pg-cap) .msg-time{position:absolute;right:8px;bottom:7px;margin:0 !important;padding:1px 7px;background:rgba(0,0,0,.5);color:#fff !important;border-radius:10px;line-height:1.5}
.bubble.pg-media:not(.pg-cap) .msg-time .ticks{color:inherit}
`
  document.head.appendChild(st)

  function tag(b) {
    const m = b._m, body = b.querySelector('.msg-body')
    if (!m || !body || m.isViewOnce) return            // ViewOnce: no se toca
    if (b._pgBody === body && b._pgSig === (m.type + '|' + (m.mediaUrl || '') + '|' + (m.content || ''))) return
    b._pgBody = body; b._pgSig = m.type + '|' + (m.mediaUrl || '') + '|' + (m.content || '')
    b.classList.remove('pg-sticker', 'pg-quoted', 'pg-media', 'pg-img', 'pg-vid', 'pg-cap')
    if (!m.mediaUrl) return
    if (m.type === 'sticker') {
      b.classList.add('pg-sticker')
      if (b.querySelector('.reply-quote')) b.classList.add('pg-quoted')
      const img = body.querySelector('img')
      if (img) { img.alt = 'Sticker'; img.onclick = () => { if (typeof openLightbox === 'function') openLightbox(m) } }
      return
    }
    if (m.type === 'image' || m.type === 'video') {
      b.classList.add('pg-media', m.type === 'image' ? 'pg-img' : 'pg-vid')
      let cap = body.querySelector('.pg-capt')
      if (m.type === 'image') cap = body.querySelector(':scope > div')          // el texto que ya dibuja ui.js
      if (m.type === 'video' && m.content && !cap) {                              // ui.js no dibuja el texto de los vídeos
        cap = document.createElement('div'); cap.textContent = m.content
        body.appendChild(cap); if (typeof linkify === 'function') linkify(cap)
      }
      if (cap && m.content) { cap.classList.add('pg-capt'); b.classList.add('pg-cap') }
      const v = body.querySelector('video'); if (v) v.controls = true
      return
    }
    if (m.type === 'document' && m.content && !body.querySelector('.pg-capt')) {  // texto de documentos
      const cap = document.createElement('div'); cap.className = 'pg-capt'; cap.style.cssText = 'padding-top:6px;white-space:pre-wrap'
      cap.textContent = m.content; body.appendChild(cap)
    }
  }
  let raf = 0
  const scan = () => { raf = 0; messagesEl.querySelectorAll('.bubble').forEach(tag) }
  const sched = () => { if (!raf) raf = requestAnimationFrame(scan) }
  new MutationObserver(sched).observe(messagesEl, { childList: true, subtree: true })
  sched()
})()
