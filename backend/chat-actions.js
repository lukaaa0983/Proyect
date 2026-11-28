// Acciones de chats que necesitan el servidor: eliminar y vaciar (varios a la vez).
// Bloquear/desbloquear ya existe en /api/block y /api/blocklist (Baileys updateBlockStatus / fetchBlocklist).
export function registerChatActions(app, { io, db }) {
  const clean = ids => (Array.isArray(ids) ? ids : []).filter(x => typeof x === "string" && x && x.length < 200).slice(0, 300)

  app.post("/api/chat-delete", (req, res) => {
    const ids = clean(req.body?.ids)
    let n = 0
    for (const id of ids) {
      try { try { db.purgeMedia(id) } catch {} db.deleteChat(id); n++ } catch (e) { console.log("⚠️ No pude eliminar", id, e.message) }
    }
    if (n) io.emit("chats_deleted", { ids })
    res.json({ ok: true, deleted: n })
  })

  app.post("/api/chat-clear", (req, res) => {
    const ids = clean(req.body?.ids)
    let n = 0
    for (const id of ids) { try { db.clearChat(id); n++ } catch (e) { console.log("⚠️ No pude vaciar", id, e.message) } }
    if (n) io.emit("chats_cleared", { ids })
    res.json({ ok: true, cleared: n })
  })
}
