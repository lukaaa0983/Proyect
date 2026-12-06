// Nombre que se muestra de cada chat PRIVADO, calculado una sola vez en el servidor para que
// la lista de chats, la cabecera del chat y el perfil del contacto muestren siempre lo mismo:
//   1) contacto guardado en la agenda  → su nombre
//   2) no guardado                     → su número completo, p. ej. "+598 92 771 455"
//   3) sin número resoluble (LID sin resolver) → el nombre público (pushName). Nunca se inventa nada.
// Los grupos y el resto de chats no se tocan. Lo guardado en la base de datos no cambia.

import { registerAgendaImport } from "./agenda-import.js"
import { importAgenda } from "../bot/lib/contacts.js"
import { parsePhoneNumberFromString } from "libphonenumber-js"

export const digitsOf = j => String(j || "").split("@")[0].split(":")[0].replace(/\D/g, "")

export function fmtPhone(d) {
  d = String(d || "").replace(/\D/g, "")
  if (!d) return ""

  try {
    const parsed = parsePhoneNumberFromString("+" + d)
    if (parsed && parsed.isPossible()) return parsed.formatInternational()
  } catch {}

  return "+" + d
}

// Misma búsqueda que ya usa /api/contact/:id (pn, lid o key), más el número ya resuelto.
export function findSaved(contacts, id, digits) {
  const targets = new Set([digitsOf(id), digits].filter(Boolean))
  const hit = (contacts || []).find(x => [x.pn, x.lid, x.key].some(v => v && (String(v) === id || targets.has(digitsOf(v)))))
  return hit && hit.name ? String(hit.name) : ""
}

const isPrivate = id => /@(s\.whatsapp\.net|lid)$/.test(String(id || ""))

export function registerNameRoutes(app, { db, getContacts, getConn }) {
  // Importación de la agenda del teléfono (selector de contactos / .vcf)
  registerAgendaImport(app, { getConn, getContacts, importAgenda })

  const pnCache = new Map()   // id@lid -> { d: dígitos|"", t }
  async function pnOf(id) {
    if (id.endsWith("@s.whatsapp.net")) return digitsOf(id)
    const c = pnCache.get(id)
    if (c && Date.now() - c.t < (c.d ? 30 * 60e3 : 60e3)) return c.d
    let d = ""
    try {
      const pn = await getConn()?.signalRepository?.lidMapping?.getPNForLID?.(id)
      d = digitsOf(pn)
    } catch {}
    pnCache.set(id, { d, t: Date.now() })
    return d
  }
  const safeContacts = () => { try { return getContacts() || [] } catch { return [] } }

  // Igual que describe(), pero sin esperar a Baileys: usa el número ya conocido (cache de /chats).
  function describeSync(id, pushName) {
    if (!isPrivate(id)) return null
    const digits = id.endsWith("@s.whatsapp.net") ? digitsOf(id) : ((pnCache.get(id) || {}).d || "")
    const saved = findSaved(safeContacts(), id, digits)
    const raw = String(pushName || "").trim()
    return { name: saved || fmtPhone(digits) || raw, saved: !!saved, number: fmtPhone(digits), pushName: raw }
  }

  // El panel emite "chat_updated" con el pushName en cada mensaje y la lista lo usaba para renombrar el chat.
  // Se corrige en el origen para que el nombre del evento sea el mismo que el de /chats.
  const io = globalThis.io
  if (io && !io.__pgNames) {
    io.__pgNames = true
    const emit = io.emit.bind(io)
    io.emit = (ev, ...args) => {
      if (ev === "chat_updated" && args[0] && typeof args[0] === "object") {
        try {
          const info = describeSync(args[0].chatId, args[0].name)
          if (info) args[0] = { ...args[0], ...info }
        } catch {}
      }
      return emit(ev, ...args)
    }
  }

  async function describe(id, chat, contacts) {
    if (!isPrivate(id)) return null
    const digits = await pnOf(id)
    const saved = findSaved(contacts, id, digits)
    const raw = String((chat && chat.name) || "").trim()
    return { name: saved || fmtPhone(digits) || raw, saved: !!saved, number: fmtPhone(digits), pushName: raw }
  }

  // Diagnóstico (solo lectura): cuántos contactos conoce el panel y cuántos traen nombre de agenda.
  app.get("/api/contacts-status", (req, res) => {
    const list = safeContacts()
    res.json({ ok: true, total: list.length, named: list.filter(c => c.name).length, onlyPushName: list.filter(c => !c.name && c.notify).length })
  })

  // Estas rutas se registran antes que las originales de server.js, por eso tienen prioridad.
  app.get("/chats", async (req, res) => {
    const all = db.getChats()
    try {
      const contacts = safeContacts()
      const ids = Object.keys(all)
      const info = await Promise.all(ids.map(id => describe(id, all[id], contacts)))
      const out = {}
      ids.forEach((id, i) => { out[id] = info[i] ? { ...all[id], ...info[i] } : all[id] })
      res.json(out)
    } catch { res.json(all) }
  })

  app.get("/chat/:id", async (req, res) => {
    const data = db.getChat(req.params.id)
    try {
      const info = await describe(req.params.id, data, safeContacts())
      res.json(info ? { ...data, ...info } : data)
    } catch { res.json(data) }
  })
}
