const socket = io()

socket.on('chat_updated', data => {
  if (!data?.chatId || !data.lastMessage) return

  try {
    const state = JSON.parse(localStorage.getItem('chatState') || '{}')
    const currentChat = location.pathname.endsWith('/chat.html')
      ? new URLSearchParams(location.search).get('id')
      : null

    if (!data.lastMessage.fromMe && currentChat !== data.chatId) {
      if (!state[data.chatId]) {
        state[data.chatId] = { unread: 0, favorite: false, archived: false }
      }
      state[data.chatId].unread = (Number(state[data.chatId].unread) || 0) + 1
      localStorage.setItem('chatState', JSON.stringify(state))
    }
  } catch (error) {
    console.error('Error actualizando mensajes no leídos:', error)
  }

  window.dispatchEvent(new CustomEvent('pg:chat-updated', { detail: data }))
})

const SocketManager = {
  joinChat(chatId) {
    socket.emit('join_chat', chatId)
  },
  sendMessage(payload) {
    socket.emit('send_message', payload)
  },
  onChatUpdated(cb) {
    socket.on('chat_updated', cb)
  },
  onReceiveMessage(cb) {
    socket.on('receive_message', cb)
  }
}
