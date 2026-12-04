// Presentación multimedia estilo WhatsApp.
// ViewOnce queda excluido. Audio, documentos y stickers conservan su tratamiento.
;(function () {
  'use strict'

  if (window.__pgMedia || typeof messagesEl === 'undefined') return
  window.__pgMedia = true

  const style = document.createElement('style')
  style.id = 'pg-media-style'
  style.textContent = `
    #messages { overflow-x: hidden; }
    .bubble { overflow-wrap: anywhere; }

    /* Stickers */
    .bubble.pg-sticker {
      position: relative;
      display: inline-block;
      width: fit-content;
      min-width: 0;
      max-width: none;
    }
    .bubble.pg-sticker .msg-body img {
      display: block;
      width: auto !important;
      height: auto !important;
      max-width: 112px !important;
      max-height: 112px !important;
      object-fit: contain;
      background: transparent !important;
      border: 0 !important;
      border-radius: 0 !important;
      cursor: pointer;
    }
    .bubble.pg-sticker:not(.pg-quoted) {
      background: transparent !important;
      box-shadow: none !important;
      border: 0 !important;
      padding: 0 !important;
    }
    .bubble.pg-sticker:not(.pg-quoted)::before,
    .bubble.pg-sticker:not(.pg-quoted)::after {
      display: none !important;
    }
    .bubble.pg-sticker:not(.pg-quoted) .msg-time {
      position: absolute;
      right: 4px;
      bottom: 4px;
      margin: 0 !important;
      padding: 1px 6px;
      background: rgba(0,0,0,.5);
      color: #fff !important;
      border-radius: 10px;
      font-size: 10px;
      line-height: 1.4;
      white-space: nowrap;
    }
    .bubble.pg-sticker.pg-quoted .msg-body { padding-top: 4px; }

    /* Fotos y vídeos */
    .bubble.pg-media {
      position: relative;
      display: flex !important;
      flex-direction: column;
      align-items: stretch;
      align-self: flex-start;
      width: fit-content !important;
      min-width: 0;
      max-width: 100% !important;
      flex: 0 1 auto;
      box-sizing: border-box;
      padding: 3px !important;
    }
    .bubble.pg-media.sent { align-self: flex-end !important; }
    .bubble.pg-media.received { align-self: flex-start !important; }

    .bubble.pg-media .msg-body {
      display: block;
      box-sizing: border-box;
      width: fit-content;
      min-width: 0;
      max-width: min(70vw, 320px);
      line-height: normal;
    }
    .bubble.pg-media .msg-media-frame {
      display: block;
      width: fit-content;
      min-width: 0;
      max-width: 100%;
      overflow: hidden;
      border-radius: 9px;
      background: #000;
    }
    .bubble.pg-img .msg-media-frame img.msg-img,
    .bubble.pg-vid .msg-media-frame video {
      display: block;
      width: auto !important;
      height: auto !important;
      max-width: min(70vw, 320px) !important;
      max-height: min(62vh, 460px) !important;
      object-fit: contain;
      border-radius: 9px;
      background: #000;
    }
    .bubble.pg-img .msg-media-frame img.msg-img { cursor: pointer; }

    /* Descripción: mismo ancho que la foto o el vídeo */
    .bubble.pg-media .pg-capt {
      position: relative;
      display: block;
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      max-width: 100%;
      margin: 0 !important;
      padding: 6px 7px 3px;
      text-align: left;
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: break-word;
      line-height: 1.35;
    }
    .bubble.pg-media .pg-caption-text {
      display: block;
      max-height: 5.4em;
      overflow: hidden;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      word-break: break-word;
      line-height: 1.35;
    }
    .bubble.pg-media .pg-capt.pg-expanded .pg-caption-text {
      max-height: none;
      overflow: visible;
    }
    .bubble.pg-media .pg-caption-toggle {
      display: block;
      margin: 4px 0 0;
      padding: 0;
      border: 0;
      background: transparent;
      color: #53bdeb;
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }

    /* Hora dentro del pie, sin descripción sobre el medio */
    .bubble.pg-media.pg-cap .msg-time {
      position: absolute !important;
      right: 8px;
      bottom: 7px;
      display: inline-flex !important;
      align-items: center;
      gap: 3px;
      margin: 0 !important;
      padding: 1px 5px !important;
      background: inherit;
      color: rgba(233,237,239,.7) !important;
      border: 0;
      border-radius: 5px;
      font-size: 11px;
      line-height: 1.3;
      white-space: nowrap;
      z-index: 1;
    }
    .bubble.pg-media.pg-cap .pg-caption-text {
      padding-right: 54px;
    }
    .bubble.pg-media.pg-cap .msg-time .ticks { white-space: nowrap; }

    /* Sin descripción: hora sobre la esquina inferior del medio */
    .bubble.pg-media:not(.pg-cap) .msg-time {
      position: absolute !important;
      right: 8px;
      bottom: 7px;
      display: flex;
      align-items: center;
      gap: 3px;
      margin: 0 !important;
      padding: 1px 7px !important;
      background: rgba(0,0,0,.55);
      color: #fff !important;
      border-radius: 10px;
      font-size: 11px;
      line-height: 1.5;
      white-space: nowrap;
    }
    .bubble.pg-media:not(.pg-cap) .msg-time .ticks { color: inherit; }

    /* Audio y documentos: conservar tarjeta y hora */
    .bubble.pg-audio .msg-body {
      min-width: min(210px,70vw);
      max-width: 76vw;
    }
    .bubble.pg-audio .audio-player {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
    }
    .bubble.pg-audio .msg-time,
    .bubble.pg-document .msg-time {
      position: static !important;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 3px;
      margin: 2px 4px 0 !important;
      padding: 0 2px !important;
      background: transparent !important;
      color: rgba(233,237,239,.65) !important;
      font-size: 11px;
      line-height: 1.35;
      white-space: nowrap;
    }
  `
  document.head.appendChild(style)

  function prepareCaption(cap, time) {
    if (!cap || cap.dataset.pgCaptionReady) return

    const text = document.createElement('div')
    text.className = 'pg-caption-text'

    Array.from(cap.childNodes).forEach(node => {
      if (node !== time) text.appendChild(node)
    })

    cap.replaceChildren(text)

    let toggle = null

    const checkOverflow = () => {
      if (!cap.isConnected || !text.isConnected) return

      if (cap.classList.contains('pg-expanded')) return

      text.style.removeProperty('max-height')
      text.style.removeProperty('overflow')

      const overflowing = text.scrollHeight > text.clientHeight + 2

      if (overflowing && !toggle) {
        toggle = document.createElement('button')
        toggle.type = 'button'
        toggle.className = 'pg-caption-toggle'
        toggle.textContent = 'Leer más'
        toggle.setAttribute('aria-expanded', 'false')

        toggle.addEventListener('click', event => {
          event.preventDefault()
          event.stopPropagation()

          const expanded = cap.classList.toggle('pg-expanded')
          text.style.maxHeight = expanded ? 'none' : '5.4em'
          text.style.overflow = expanded ? 'visible' : 'hidden'
          toggle.textContent = expanded ? 'Leer menos' : 'Leer más'
          toggle.setAttribute('aria-expanded', String(expanded))
        })

        cap.appendChild(toggle)
      } else if (!overflowing && toggle) {
        toggle.remove()
        toggle = null
        cap.classList.remove('pg-expanded')
      }
    }

    if (time) cap.appendChild(time)
    cap.dataset.pgCaptionReady = '1'

    requestAnimationFrame(checkOverflow)

    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(checkOverflow)
      observer.observe(text)
      cap._pgCaptionObserver = observer
    }
  }

  function fitMediaWidth(bubble, body) {
    const frame = body.querySelector('.msg-media-frame')
    const media = frame && frame.querySelector('img, video')
    if (!frame || !media) return

    if (bubble._pgMediaObserver) bubble._pgMediaObserver.disconnect()

    let pending = false

    const apply = () => {
      if (pending) return
      pending = true

      requestAnimationFrame(() => {
        pending = false
        if (!bubble.isConnected || !body.isConnected) return

        const width = frame.getBoundingClientRect().width
        if (width > 0) {
          body.style.width = Math.ceil(width) + 'px'
          body.style.maxWidth = 'min(70vw, 320px)'
        }
      })
    }

    media.addEventListener('load', apply)
    media.addEventListener('loadedmetadata', apply)
    media.addEventListener('loadeddata', apply)

    if (typeof ResizeObserver === 'function') {
      bubble._pgMediaObserver = new ResizeObserver(apply)
      bubble._pgMediaObserver.observe(frame)
      bubble._pgMediaObserver.observe(media)
    }

    apply()
  }

  function tag(bubble) {
    const msg = bubble._m
    const body = bubble.querySelector('.msg-body')

    if (!msg || !body || msg.isViewOnce) return

    const signature = [
      msg.type,
      msg.mediaUrl || '',
      msg.content || ''
    ].join('|')

    if (bubble._pgBody === body && bubble._pgSig === signature) return

    bubble._pgBody = body
    bubble._pgSig = signature

    bubble.classList.remove(
      'pg-sticker', 'pg-quoted', 'pg-media', 'pg-img',
      'pg-vid', 'pg-cap', 'pg-audio', 'pg-document'
    )

    if (!msg.mediaUrl) return

    const time = bubble.querySelector('.msg-time')

    const moveTime = target => {
      if (time && target && time.parentNode !== target) {
        target.appendChild(time)
      }
    }

    if (msg.type === 'sticker') {
      bubble.classList.add('pg-sticker')

      if (bubble.querySelector('.reply-quote')) {
        bubble.classList.add('pg-quoted')
      }

      const img = body.querySelector('img')
      if (img) {
        img.alt = 'Sticker'
        img.onclick = () => {
          if (typeof openLightbox === 'function') openLightbox(msg)
        }
      }
      return
    }

    if (msg.type === 'image' || msg.type === 'video') {
      bubble.classList.add(
        'pg-media',
        msg.type === 'image' ? 'pg-img' : 'pg-vid'
      )

      let caption = body.querySelector('.msg-caption, .pg-capt')

      if (msg.type === 'video' && msg.content && !caption) {
        caption = document.createElement('div')
        caption.className = 'msg-caption'
        caption.textContent = msg.content
        body.appendChild(caption)

        if (typeof linkify === 'function') linkify(caption)
      }

      if (caption && msg.content) {
        caption.classList.add('pg-capt')
        bubble.classList.add('pg-cap')
        prepareCaption(caption, time)
      }

      const video = body.querySelector('video')
      if (video) video.controls = true

      fitMediaWidth(bubble, body)
      return
    }

    if (msg.type === 'audio') {
      bubble.classList.add('pg-audio')
      if (body.querySelector('.audio-player')) moveTime(body)
      return
    }

    if (msg.type === 'document') {
      bubble.classList.add('pg-document')
      if (body.querySelector('.multimedia-tag')) moveTime(body)
    }
  }

  let raf = 0

  const scan = () => {
    raf = 0
    messagesEl.querySelectorAll('.bubble').forEach(tag)
  }

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(scan)
  }

  new MutationObserver(schedule).observe(messagesEl, {
    childList: true,
    subtree: true
  })

  schedule()
})()
