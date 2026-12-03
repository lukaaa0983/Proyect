// Traduce identificadores internos (@lid) al teléfono real, SOLO cuando WhatsApp lo ha revelado.
// Fuentes: mapeo de Baileys, agenda/grupos que guarda el bot (contactos.json) y metadata de los grupos.
// Si WhatsApp oculta el número (grupos grandes), no se inventa nada: el panel muestra solo el nombre.
const dig = j => String(j || "").split("@")[0].split(":")[0].replace(/\D/g, "")
const isLid = j => String(j || "").endsWith("@lid")

export function registerLidResolve(app, { getConn, getContacts }) {
  let idx = { t: 0, map: new Map() }
  const fromStore = lid => {
    if (Date.now() - idx.t > 5000) {
      const m = new Map()
      for (const c of (getContacts?.() || [])) if (c.lid && c.pn) m.set(dig(c.lid), c.pn)
      idx = { t: Date.now(), map: m }
    }
    return idx.map.get(dig(lid)) || ""
  }
  const fromGroups = new Map()
  let lastFetch = 0
  async function scanGroups(conn, want) {
    if (Date.now() - lastFetch < 10 * 60e3) return fromGroups.get(want) || ""
    lastFetch = Date.now()
    try {
      const gs = await conn.groupFetchAllParticipating()
      for (const g of Object.values(gs || {})) for (const p of g.participants || []) {
        const ids = [p?.id, p?.lid, p?.phoneNumber].filter(Boolean)
        const lid = ids.find(isLid), pn = ids.find(j => String(j).endsWith("@s.whatsapp.net"))
        if (lid && pn) fromGroups.set(dig(lid), dig(pn))
      }
    } catch {}
    return fromGroups.get(want) || ""
  }

  async function resolve(jid) {
    const lid = dig(jid) + "@lid", d = dig(lid), tried = []
    const conn = getConn?.()
    try { tried.push("baileys"); const r = await conn?.signalRepository?.lidMapping?.getPNForLID?.(lid); if (r && dig(r)) return { pn: dig(r), source: "baileys", tried } } catch {}
    tried.push("agenda"); const s = fromStore(lid); if (s) return { pn: s, source: "agenda", tried }
    tried.push("grupos"); if (fromGroups.get(d)) return { pn: fromGroups.get(d), source: "grupos", tried }
    if (conn) { const g = await scanGroups(conn, d); if (g) return { pn: g, source: "grupos", tried } }
    return { pn: "", source: null, tried }
  }

  // Misma ruta y mismo formato que usa chat.js ({ pn }), con más fuentes. Se registra antes que la original.
  app.get("/api/pn/:id", async (req, res) => {
    try {
      const id = String(req.params.id || "")
      if (id.endsWith("@s.whatsapp.net")) return res.json({ ok: true, pn: dig(id) })
      const r = await resolve(id.includes("@") ? id : id + "@lid")
      res.json({ ok: true, pn: r.pn })
    } catch { res.json({ ok: true, pn: "" }) }
  })
  // Diagnóstico: ¿quién conoce el teléfono de este identificador?
  app.get("/api/lid-debug/:id", async (req, res) => res.json({ ok: true, ...(await resolve(req.params.id)) }))

  // Mensajes de grupo nuevos: se guarda el teléfono en vez del identificador interno cuando se conoce.
  app.use("/message", async (req, res, next) => {
    try {
      const b = req.body
      if (req.method === "POST" && b && b.isGroup === true && isLid(b.senderId)) {
        const r = await resolve(b.senderId)
        if (r.pn) { b.senderLid = b.senderId; b.senderId = r.pn + "@s.whatsapp.net" }
      }
    } catch {}
    next()
  })
}
