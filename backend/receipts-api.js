// Recibos reales de WhatsApp para la pantalla «Info. del mensaje».
// Escucha los eventos de Baileys desde el servidor (sin tocar el bot) y guarda en cada mensaje enviado:
//   receipts: { "<jid de quien lo recibió>": { delivered, read, played } }
// Cada valor es una hora en ms, o true si WhatsApp avisó del estado pero no dio la hora. Nada se inventa.

const stripDevice = j => String(j || "").replace(/:\d+(?=@)/, "")
const toMs = n => {
  if (n == null) return undefined
  const v = typeof n === "object" && typeof n.toNumber === "function" ? n.toNumber() : Number(n)
  return Number.isFinite(v) && v > 0 ? v * 1000 : undefined
}

// Une un recibo nuevo con lo ya guardado. Devuelve true si algo cambió.
export function mergeReceipt(msg, user, r) {
  user = stripDevice(user)
  if (!msg || !user || !r) return false
  const cur = (msg.receipts && msg.receipts[user]) || {}
  const next = { ...cur }
  let changed = false
  for (const k of ["delivered", "read", "played", "deliveredSeen", "readSeen", "playedSeen"]) {
    const v = r[k]
    if (v === undefined || v === null) continue
    const old = next[k]
    if (typeof v === "number") {
      if (old === undefined || old === true || v < old) { next[k] = v; changed = true }   // se conserva la hora más temprana
    } else if (v === true && old === undefined) { next[k] = true; changed = true }
  }
  if (changed) msg.receipts = { ...(msg.receipts || {}), [user]: next }
  return changed
}

const recent = []
const note = (ev, info) => { recent.push({ t: Date.now(), ev, ...info }); if (recent.length > 40) recent.shift() }
export const receiptsDebug = () => recent.slice()

export function attachReceipts(conn, { db, io }) {
  const apply = (chatId, msgId, user, r) => {
    if (!chatId || !msgId) return
    let did = false
    const m = db.updateMessage(chatId, msgId, x => { did = mergeReceipt(x, user, r) })
    if (m && did) io?.to?.(chatId)?.emit?.("message_updated", { chatId, msg: m })
  }

  // Cambios de integrantes: se guarda cuándo entró cada persona (solo lo que el bot vio mientras estaba conectado).
  conn.ev.on("group-participants.update", u => {
    try {
      if (!u || u.action !== "add" || !u.id || typeof db.recordJoin !== "function") return
      for (const p of u.participants || []) {
        const ids = typeof p === "string" ? [p] : [p?.id, p?.phoneNumber, p?.lid]
        for (const j of ids) { const d = String(j || "").split("@")[0].split(":")[0].replace(/\D/g, ""); if (d) db.recordJoin(u.id, d, Date.now()) }
      }
    } catch {}
  })

  // Grupos (y estados): un recibo por participante, con su hora.
  conn.ev.on("message-receipt.update", list => {
    for (const u of list || []) {
      const k = u?.key, rc = u?.receipt
      if (!k || !rc || k.fromMe === false) continue
      note("message-receipt.update", { fields: Object.keys(rc), key: { fromMe: k.fromMe, remoteJid: k.remoteJid } })
      apply(k.remoteJid, k.id, rc.userJid, { delivered: toMs(rc.receiptTimestamp), read: toMs(rc.readTimestamp), played: toMs(rc.playedTimestamp) })
    }
  })

  // Chats individuales: Baileys solo avisa del estado (entregado / leído / reproducido), no de la hora.
  conn.ev.on("messages.update", list => {
    for (const u of list || []) {
      const k = u?.key, st = u?.update?.status
      if (!k || !k.fromMe || !k.remoteJid || k.remoteJid.endsWith("@g.us") || k.remoteJid === "status@broadcast") continue
      if (!(st >= 3)) continue
      const ts = toMs(u.update.messageTimestamp)   // solo si WhatsApp la envía; si no, queda «sin hora»
      const r = {}
      if (st === 3) r.delivered = ts ?? true
      else if (st === 4) r.read = ts ?? true
      else if (st >= 5) r.played = ts ?? true
      if (ts === undefined) { const now = Date.now(); if (st === 3) r.deliveredSeen = now; else if (st === 4) r.readSeen = now; else if (st >= 5) r.playedSeen = now }
      note("messages.update", { status: st, hasTs: ts !== undefined, key: { fromMe: k.fromMe, remoteJid: k.remoteJid } })
      apply(k.remoteJid, k.id, k.remoteJid, r)
    }
  })
}

// El bot crea un socket nuevo en cada reconexión: se engancha una vez a cada uno.
export function registerReceipts({ db, getConn, io = globalThis.io }) {
  let attached = null
  const tick = () => {
    let c = null
    try { c = getConn() } catch {}
    if (c && c !== attached && c.ev && typeof c.ev.on === "function") {
      attached = c
      try { attachReceipts(c, { db, io }) } catch (e) { console.log("⚠️ Recibos de mensajes no disponibles: " + (e?.message || e)) }
    }
  }
  tick()
  const t = setInterval(tick, 250)
  if (t.unref) t.unref()
  return tick
}

// Rutas de apoyo para la pantalla Info.: ingresos a grupos y diagnóstico.
export function registerReceiptsRoutes(app, { db }) {
  app.get("/api/receipts/joins/:chatId", (req, res) => {
    try { res.json({ ok: true, joins: typeof db.joinsOf === "function" ? db.joinsOf(req.params.chatId) : {} }) } catch { res.json({ ok: false, joins: {} }) }
  })
  app.get("/api/receipts/debug", (req, res) => res.json({ ok: true, recent: receiptsDebug() }))
}
