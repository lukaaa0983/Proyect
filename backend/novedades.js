// Novedades: estados (persistentes 24 h) y canales. Se engancha ANTES de /status-update con next(): el flujo actual no cambia.
// Funciones de Baileys usadas (todas con comprobación en tiempo de ejecución): sendMessage('status@broadcast', …, { statusJidList }),
// newsletterMetadata / newsletterFollow / newsletterUnfollow / newsletterSubscribed / newsletterReactMessage / subscribeNewsletterUpdates.
import fs from "fs"
import path from "path"
import crypto from "crypto"
import { fileURLToPath } from "url"

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "data")
const F_ST = path.join(DIR, "estados.json"), F_PRIV = path.join(DIR, "estados-privacidad.json"), F_CH = path.join(DIR, "canales.json")
const DAY = 24 * 3600e3
const load = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")) } catch { return d } }
const save = (f, v) => { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)) } catch (e) { console.log("⚠️ No pude guardar", path.basename(f), e.message) } }
const dig = j => String(j || "").split("@")[0].split(":")[0].replace(/\D/g, "")
const cleanJid = j => String(j || "").replace(/:\d+@/, "@")

// Formato antiguo {mode, list} -> {mode, except, only, friends}
function migratePriv(p) {
  const o = { mode: "contacts", except: [], only: [], friends: [] }
  if (!p || typeof p !== "object") return o
  for (const k of ["except", "only", "friends"]) if (Array.isArray(p[k])) o[k] = p[k].filter(x => typeof x === "string")
  if (Array.isArray(p.list)) { if (p.mode === "except") o.except = p.list; if (p.mode === "only") o.only = p.list }
  if (["contacts", "except", "only", "friends"].includes(p.mode)) o.mode = p.mode
  return o
}

export function registerNovedades(app, { io, db, getBot }) {
  let estados = load(F_ST, []).filter(s => Date.now() - s.timestamp < DAY)
  let priv = migratePriv(load(F_PRIV, {}))
  let canales = load(F_CH, { followed: {} })
  const conn = () => getBot()?.getConn?.()
  const meJid = () => { const c = conn(); return c ? dig(c.user?.id) + "@s.whatsapp.net" : "" }
  const persist = () => save(F_ST, estados)
  const prune = () => { const n = estados.length; estados = estados.filter(s => Date.now() - s.timestamp < DAY); if (estados.length !== n) persist() }
  setInterval(prune, 5 * 60e3).unref?.()

  // ---------- recibir estados (copia persistente; el flujo original sigue con next()) ----------
  app.use("/status-update", (req, res, next) => {
    try {
      const b = req.body || {}
      const id = b.messageKey?.id
      if (b.senderId && id && !estados.some(s => s.id === id)) {
        const mine = !!b.messageKey?.fromMe
        const e = { id, own: mine, senderId: mine ? "me" : b.senderId, name: mine ? "Tú" : (b.senderName || dig(b.senderId)), type: b.type || "text", text: b.text || "", mediaUrl: b.mediaUrl ? db.saveMedia(b.mediaUrl) : null, timestamp: Number(b.timestamp) || Date.now(), key: b.messageKey }
        if (Date.now() - e.timestamp < DAY) { estados.push(e); persist(); io.emit("novedades_estado", { id }) }
      }
    } catch (e) { console.log("⚠️ novedades:", e.message) }
    next()
  })

  const view = s => ({ id: s.id, type: s.type, text: s.text, mediaUrl: s.mediaUrl, timestamp: s.timestamp, color: s.color || null })
  app.get("/api/novedades/estados", (req, res) => {
    prune()
    const by = new Map()
    for (const s of estados.slice().sort((a, b) => a.timestamp - b.timestamp)) {
      const k = s.own ? "me" : s.senderId
      if (!by.has(k)) by.set(k, { senderId: k, name: s.name, items: [] })
      const g = by.get(k); g.items.push(view(s)); if (!s.own && s.name) g.name = s.name
    }
    const me = by.get("me") || { senderId: "me", name: "Tú", items: [] }; by.delete("me")
    const contacts = [...by.values()].sort((a, b) => b.items.at(-1).timestamp - a.items.at(-1).timestamp)
    res.json({ ok: true, me, contacts, privacy: priv })
  })

  // ---------- privacidad ----------
  const privateChats = () => Object.keys(db.getChats()).filter(j => j.endsWith("@s.whatsapp.net"))
  app.get("/api/novedades/privacidad", (req, res) => {
    const chats = db.getChats()
    res.json({ ok: true, ...priv, contacts: privateChats().map(j => ({ id: j, name: chats[j]?.name && !String(chats[j].name).includes("@") ? chats[j].name : "+" + dig(j) })).sort((a, b) => a.name.localeCompare(b.name, "es")) })
  })
  app.post("/api/novedades/privacidad", (req, res) => {
    const b = req.body || {}
    if (!["contacts", "except", "only", "friends"].includes(b.mode)) return res.json({ ok: false, error: "Opción no válida" })
    const L = k => Array.isArray(b[k]) ? [...new Set(b[k].filter(x => typeof x === "string"))].slice(0, 1000) : priv[k]
    priv = { mode: b.mode, except: L("except"), only: L("only"), friends: L("friends") }
    save(F_PRIV, priv); res.json({ ok: true })
  })
  const recipients = () => {
    const all = privateChats(), me = meJid()
    const r = priv.mode === "except" ? all.filter(j => !priv.except.includes(j)) : priv.mode === "only" ? priv.only : priv.mode === "friends" ? priv.friends : all
    return [...new Set([...r.filter(j => j.endsWith("@s.whatsapp.net")), me].filter(Boolean))]
  }

  // ---------- publicar / eliminar / responder / reaccionar ----------
  const need = () => { const c = conn(); if (!c) throw new Error("El bot no está conectado a WhatsApp"); return c }
  app.post("/api/novedades/publicar", async (req, res) => {
    try {
      const c = need(), { text, color, font, mediaUrl, type, caption } = req.body || {}
      const jids = recipients()
      if ((priv.mode === "only" || priv.mode === "friends") && jids.length <= 1) return res.json({ ok: false, error: "Elige con quién compartir tu estado (Privacidad de estados)" })
      const opts = { statusJidList: jids }
      let content, entry = { own: true, senderId: "me", name: "Tú", text: "", type: "text", mediaUrl: null, color: null }
      if (mediaUrl) {
        const m = /^data:(image|video)\/[\w.+-]+;base64,/.exec(String(mediaUrl))
        if (!m) return res.json({ ok: false, error: "Formato no válido (foto o vídeo)" })
        const buf = Buffer.from(String(mediaUrl).split(",")[1], "base64")
        if (buf.length > 30 * 1024 * 1024) return res.json({ ok: false, error: "El archivo supera los 30 MB" })
        const cap = String(caption || "").slice(0, 700) || undefined
        content = m[1] === "video" ? { video: buf, caption: cap } : { image: buf, caption: cap }
        entry = { ...entry, type: m[1], text: cap || "", mediaUrl: db.saveMedia(mediaUrl) }
      } else if (text && String(text).trim()) {
        const t = String(text).trim().slice(0, 700), col = /^#[0-9a-f]{6}$/i.test(color) ? color : "#128c7e"
        content = { text: t }; Object.assign(opts, { backgroundColor: col, font: Number(font) || 1 }); entry = { ...entry, text: t, color: col }
      } else return res.json({ ok: false, error: "El estado está vacío" })
      const sent = await c.sendMessage("status@broadcast", content, opts)
      if (!sent?.key?.id) return res.json({ ok: false, error: "WhatsApp no confirmó la publicación" })
      estados.push({ ...entry, id: sent.key.id, timestamp: Date.now(), key: sent.key }); persist()
      io.emit("novedades_estado", { id: sent.key.id })
      res.json({ ok: true, to: jids.length - 1 })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo publicar" }) }
  })

  app.post("/api/novedades/eliminar", async (req, res) => {
    try {
      const c = need(), s = estados.find(x => x.id === String(req.body?.id || "") && x.own)
      if (!s) return res.json({ ok: false, error: "Estado no encontrado" })
      await c.sendMessage("status@broadcast", { delete: s.key }, { statusJidList: recipients() })
      estados = estados.filter(x => x !== s); persist(); io.emit("novedades_estado", { id: s.id })
      res.json({ ok: true })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo eliminar" }) }
  })

  const label = { image: "Foto", video: "Vídeo", text: "Estado" }
  app.post("/api/novedades/responder", async (req, res) => {
    try {
      const c = need(), { id, text } = req.body || {}, s = estados.find(x => x.id === String(id) && !x.own), t = String(text || "").trim().slice(0, 2000)
      if (!s || !t) return res.json({ ok: false, error: !s ? "Estado no encontrado" : "Escribe una respuesta" })
      const body = s.type === "image" ? { imageMessage: { caption: s.text || "" } } : s.type === "video" ? { videoMessage: { caption: s.text || "" } } : { conversation: s.text || "" }
      const sent = await c.sendMessage(s.senderId, { text: t }, { quoted: { key: { remoteJid: "status@broadcast", id: s.id, participant: s.senderId, fromMe: false }, message: body } })
      const message = { type: "text", content: t, fromMe: true, senderName: "Tú", timestamp: Date.now(), waMessageKey: sent?.key || null, mediaUrl: null,
        replyTo: { waMessageKey: { id: s.id, remoteJid: "status@broadcast", participant: s.senderId }, senderName: "Estado de " + s.name, content: s.text || label[s.type] || "Estado", type: s.type } }
      const name = db.saveMessage(s.senderId, null, message)
      io.to(s.senderId).emit("receive_message", message); io.emit("chat_updated", { chatId: s.senderId, name, lastMessage: message })
      res.json({ ok: true })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo enviar la respuesta" }) }
  })

  app.post("/api/novedades/reaccionar", async (req, res) => {
    try {
      const c = need(), { id, emoji } = req.body || {}, s = estados.find(x => x.id === String(id) && !x.own)
      if (!s || !emoji) return res.json({ ok: false, error: "Estado no encontrado" })
      await c.sendMessage(s.senderId, { react: { text: String(emoji).slice(0, 8), key: { remoteJid: "status@broadcast", id: s.id, participant: s.senderId, fromMe: false } } }, { statusJidList: [s.senderId, meJid()].filter(Boolean) })
      res.json({ ok: true })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo reaccionar" }) }
  })

  // ---------- canales ----------
  const pic = m => { const p = m?.picture; return p?.url || (p?.directPath ? "https://pps.whatsapp.net" + p.directPath : "") || "" }
  async function metaOf(jid) {
    const c = conn(); if (!c || typeof c.newsletterMetadata !== "function") return null
    try { return await c.newsletterMetadata("jid", jid) } catch { return null }
  }
  const remember = (jid, p) => { canales.followed[jid] = { ...(canales.followed[jid] || { added: Date.now() }), ...p }; save(F_CH, canales) }
  let subscribedAt = 0
  async function discover() {
    const c = conn()
    if (!c || typeof c.newsletterSubscribed !== "function" || Date.now() - subscribedAt < 10 * 60e3) return
    subscribedAt = Date.now()
    try {
      const l = await c.newsletterSubscribed()
      for (const x of Array.isArray(l) ? l : []) { const id = x?.id; if (id && String(id).endsWith("@newsletter")) remember(id, { name: x.name?.text || x.name || x.thread_metadata?.name?.text || canales.followed[id]?.name || "", picture: pic(x) || canales.followed[id]?.picture || "" }) }
    } catch (e) { console.log("ℹ️ newsletterSubscribed no disponible:", e.message) }
  }
  const lastOf = jid => { try { const ms = db.getChat(jid, 5).messages; return ms[ms.length - 1] || null } catch { return null } }

  app.get("/api/novedades/canales", async (req, res) => {
    try {
      await discover()
      const chats = db.getChats(), ids = new Set([...Object.keys(canales.followed), ...Object.keys(chats).filter(j => j.endsWith("@newsletter"))])
      const out = []
      for (const id of ids) {
        let f = canales.followed[id] || {}
        if (!f.name || f.name === id) { const m = await metaOf(id); if (m) { remember(id, { name: m.name || f.name || "", picture: pic(m) || f.picture || "", subscribers: m.subscribers }); f = canales.followed[id] } }
        const l = lastOf(id)
        out.push({ id, name: f.name || (chats[id]?.name && !String(chats[id].name).includes("@") ? chats[id].name : "Canal"), picture: f.picture || "", last: l ? { type: l.type, text: l.content || "", ts: l.timestamp } : null })
      }
      out.sort((a, b) => (b.last?.ts || 0) - (a.last?.ts || 0))
      res.json({ ok: true, canales: out, caps: { follow: typeof conn()?.newsletterFollow === "function", metadata: typeof conn()?.newsletterMetadata === "function", react: typeof conn()?.newsletterReactMessage === "function" } })
    } catch (e) { res.json({ ok: false, canales: [], error: e?.message }) }
  })

  app.get("/api/novedades/canal/:id", async (req, res) => {
    try {
      const id = req.params.id; if (!id.endsWith("@newsletter")) return res.json({ ok: false })
      try { await conn()?.subscribeNewsletterUpdates?.(id) } catch {}
      const m = await metaOf(id), f = canales.followed[id] || {}
      const posts = db.getChat(id, 200).messages.map(x => ({ type: x.type, text: x.content || "", mediaUrl: x.mediaUrl, ts: x.timestamp, serverId: x.waMessageKey?.server_id || null }))
      res.json({ ok: true, id, name: m?.name || f.name || "Canal", picture: pic(m) || f.picture || "", description: m?.description || "", subscribers: m?.subscribers ?? f.subscribers ?? null, posts })
    } catch (e) { res.json({ ok: false, error: e?.message }) }
  })

  app.post("/api/novedades/canales/seguir", async (req, res) => {
    try {
      const c = need(); if (typeof c.newsletterMetadata !== "function" || typeof c.newsletterFollow !== "function") return res.json({ ok: false, error: "Esta versión de Baileys no permite seguir canales" })
      const raw = String(req.body?.link || "").trim(), code = (/whatsapp\.com\/channel\/([\w-]+)/i.exec(raw) || [])[1] || (/^[\w-]{15,}$/.test(raw) ? raw : "")
      if (!code) return res.json({ ok: false, error: "Pega el enlace del canal (whatsapp.com/channel/…)" })
      const m = await c.newsletterMetadata("invite", code)
      if (!m?.id) return res.json({ ok: false, error: "No encontré ese canal" })
      await c.newsletterFollow(m.id); remember(m.id, { name: m.name || "", picture: pic(m), subscribers: m.subscribers })
      try { await c.subscribeNewsletterUpdates?.(m.id) } catch {}
      res.json({ ok: true, id: m.id, name: m.name || "" })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo seguir el canal" }) }
  })
  app.post("/api/novedades/canales/dejar", async (req, res) => {
    try {
      const c = need(), id = String(req.body?.id || ""); if (!id.endsWith("@newsletter")) return res.json({ ok: false })
      if (typeof c.newsletterUnfollow !== "function") return res.json({ ok: false, error: "Esta versión de Baileys no permite dejar de seguir canales" })
      await c.newsletterUnfollow(id); delete canales.followed[id]; save(F_CH, canales)
      res.json({ ok: true })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo dejar de seguir" }) }
  })
  app.post("/api/novedades/canales/reaccionar", async (req, res) => {
    try {
      const c = need(), { id, serverId, emoji } = req.body || {}
      if (typeof c.newsletterReactMessage !== "function" || !serverId) return res.json({ ok: false, error: "No disponible para esta publicación" })
      await c.newsletterReactMessage(String(id), String(serverId), emoji || undefined); res.json({ ok: true })
    } catch (e) { res.json({ ok: false, error: e?.message || "No se pudo reaccionar" }) }
  })
}
