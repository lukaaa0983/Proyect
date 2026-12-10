(() => {
  const styleId = 'wa-nav-badges-style'

  if (!document.getElementById(styleId)) {
    const style = document.createElement('style')
    style.id = styleId
    style.textContent = `
      #bottomNav .nav-pill {
        position: relative;
        overflow: visible;
      }

      #bottomNav .nbadge {
        position: absolute;
        top: -6px;
        right: -4px;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border: 2px solid #0b1014;
        border-radius: 999px;
        background: #00a884;
        color: #0b141a;
        font: 700 10px/1 Roboto, system-ui, sans-serif;
        white-space: nowrap;
        pointer-events: none;
      }
    `
    document.head.appendChild(style)
  }

  function setBadge(index, count) {
    const items = document.querySelectorAll('#bottomNav .nav-item')
    const item = items[index]
    if (!item) return

    const anchor = item.querySelector('.nav-pill') || item.firstElementChild
    if (!anchor) return

    anchor.style.position = 'relative'
    anchor.style.overflow = 'visible'

    let badge = Array.from(anchor.children)
      .find(el => el.classList.contains('nbadge'))

    const value = Math.max(0, Number(count) || 0)

    if (!value) {
      if (badge) badge.remove()
      return
    }

    if (!badge) {
      badge = document.createElement('span')
      badge.className = 'nbadge'
      badge.setAttribute('role', 'status')
      anchor.appendChild(badge)
    }

    badge.textContent = value > 99 ? '99+' : String(value)
    badge.setAttribute(
      'aria-label',
      value + (index === 0 ? ' chats sin leer' : ' llamadas perdidas')
    )
  }

  function updateChatBadge() {
    try {
      const state = JSON.parse(localStorage.getItem('chatState') || '{}')
      const count = Object.values(state)
        .filter(s => s && Number(s.unread || 0) > 0).length

      setBadge(0, count)
    } catch {
      setBadge(0, 0)
    }
  }

  async function updateCallsBadge() {
    const onCallsPage = location.pathname.startsWith('/calls')

    if (onCallsPage) {
      try {
        localStorage.setItem('callsSeen', String(Date.now()))
      } catch {}
      setBadge(3, 0)
      return
    }

    let seen = 0
    try {
      seen = Number(localStorage.getItem('callsSeen') || 0)
    } catch {}

    try {
      const response = await fetch('/calls', { cache: 'no-store' })
      if (!response.ok) throw new Error('Error al cargar llamadas')

      const calls = await response.json()
      const count = Array.isArray(calls)
        ? calls.filter(c =>
            (c.status === 'timeout' || c.status === 'reject') &&
            Number(c.date || 0) > seen
          ).length
        : 0

      setBadge(3, count)
    } catch {}
  }

  function refresh() {
    updateChatBadge()
    updateCallsBadge()
  }

  refresh()

  window.addEventListener('storage', event => {
    if (event.key === 'chatState' || event.key === 'callsSeen') refresh()
  })

  window.addEventListener('focus', refresh)

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh()
  })

  window.addEventListener('pg:chat-updated', refresh)
  setInterval(refresh, 5000)
})()
