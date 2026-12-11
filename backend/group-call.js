// Llamadas grupales por ENLACE de WhatsApp. No hace sonar teléfonos: crea el enlace real y lo envía.
const MAX_PRIVATE = 8
const digits = j => String(j || "").split("@")[0].split(":")[0]

export function registerGroupCallRoutes(app, { io, db, getBot }) {
  let busy = false

  app.post("/api/group-call", async (req, res) => {
    const { chatId, video, targets = [] } = req.body || {}
    const fail = error => res.json({ ok: false, error })
    if (!String(chatId).endsWith("@g.us") || !Array.isArray(targets)) return fail("Datos inválidos")
    if (targets.length > MAX_PRIVATE) return fail("Máximo " + MAX_PRIVATE + " personas por privado; para más, enviá al grupo")
    if (busy) return fail("Ya hay un envío en curso")
    busy = true
    try {
      const bot = getBot()
      const conn = bot?.getConn?.()
      if (!conn) return fail("Bot desconectado")
      if (typeof conn.createCallLink !== "function") return fail("Tu versión de Baileys no crea enlaces de llamada")

      const group = await conn.groupMetadata(chatId)
      const chats = db.getChats()
      const mine = [conn.user?.id, conn.user?.lid].filter(Boolean).map(digits)
      const dest = []
      for (const id of new Set(targets)) {
        const p = group.participants.find(x => x.id === id)
        if (!p || [p.id, p.phoneNumber, p.lid].some(x => x && mine.includes(digits(x)))) return fail("Participante inválido")
        const pn = p.phoneNumber || (await conn.signalRepository?.lidMapping?.getPNForLID?.(p.id).catch(() => null))
        const clean = pn ? digits(pn) + "@s.whatsapp.net" : ""
        dest.push(chats[p.id] ? p.id : clean || p.id)
      }
      if (!dest.length) dest.push(chatId)

      const kind = video ? "video" : "audio"
      let timer
      const token = await Promise.race([
        conn.createCallLink(kind),
        new Promise((_, no) => { timer = setTimeout(() => no(new Error("WhatsApp tardó demasiado")), 20000) })
      ]).finally(() => clearTimeout(timer))
      if (!token) return fail("WhatsApp no devolvió el enlace")

      const link = "https://call.whatsapp.com/" + (video ? "video" : "voice") + "/" + token
      const text = (video ? "Videollamada" : "Llamada") + " de WhatsApp: " + link
      let sent = 0
      for (const jid of dest) {
        try {
          const r = await bot.sendRaw(jid, { text })
          const message = { type: "text", content: text, fromMe: true, senderName: "Tú", timestamp: Date.now(), waMessageKey: r?.key || null, mediaUrl: null, replyTo: null }
          const name = db.saveMessage(jid, null, message)
          io.to(jid).emit("receive_message", message)
          io.emit("chat_updated", { chatId: jid, name, lastMessage: message })
          sent++
        } catch (e) { console.log("❌ Enlace de llamada:", e.message) }
      }
      if (!sent) return fail("No se pudo enviar el enlace")
      res.json({ ok: true, link, sent, total: dest.length })
    } catch (e) {
      fail(e?.message || "Error")
    } finally {
      busy = false
    }
  })
}
