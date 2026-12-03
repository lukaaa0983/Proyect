// Agenda real que Baileys entrega al bot (contacts.upsert / contacts.update / historial).
// Se guarda en bot/contactos.json para no perderla al reiniciar.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const FILE  = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'contactos.json')
const store = new Map()
let timer = null

const dig  = j => String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const isPn = j => String(j || '').endsWith('@s.whatsapp.net')
const isLid = j => String(j || '').endsWith('@lid')

try { for (const c of JSON.parse(fs.readFileSync(FILE, 'utf8'))) store.set(c.key, c) } catch {}

function saveSoon() {
  clearTimeout(timer)
  timer = setTimeout(() => { try { fs.writeFileSync(FILE, JSON.stringify([...store.values()])) } catch {} }, 3000)
}

function absorb(c) {
  if (!c || !c.id) return
  const pnJid = isPn(c.id) ? c.id : (c.phoneNumber && isPn(c.phoneNumber) ? c.phoneNumber : (c.pn && isPn(c.pn) ? c.pn : ''))
  const lid   = isLid(c.id) ? c.id : (c.lid && isLid(c.lid) ? c.lid : '')
  const pn    = dig(pnJid)
  const key   = pn || lid
  if (!key) return
  let cur = store.get(key)
  // Si antes estaba guardado solo con LID y ahora conocemos el número, se unifica.
  if (!cur && pn && lid && store.has(lid)) { cur = store.get(lid); store.delete(lid) }
  cur = cur || { key }
  cur.key = key
  if (pn) cur.pn = pn
  if (lid) cur.lid = lid
  if (c.name) cur.name = c.name
  if (c.notify) cur.notify = c.notify
  if (c.verifiedName) cur.verified = c.verifiedName
  store.set(key, cur)
  saveSoon()
}

export function getContacts() { return [...store.values()] }

// Agenda personal importada desde el teléfono (selector de contactos o archivo .vcf): [{ pn: '59892771455', name }]
export function importAgenda(entries) {
  let n = 0
  for (const e of entries || []) {
    if (e && e.name && /^\d{8,15}$/.test(String(e.pn))) { absorb({ id: e.pn + '@s.whatsapp.net', name: String(e.name) }); n++ }
  }
  return n
}

const named = () => { let n = 0; for (const c of store.values()) if (c.name) n++; return n }

// Baileys solo entrega la agenda completa al vincular el dispositivo; después solo envía cambios.
// Si en el archivo casi no hay nombres, se olvida la versión guardada de la agenda y se vuelve a pedir
// a WhatsApp (una sola vez por arranque). Si algo falla, solo se avisa en consola.
let asked = false
async function askAgenda(conn) {
  if (asked) return
  asked = true
  if (typeof conn.resyncAppState !== 'function') { console.log('⚠️ Esta versión de Baileys no permite pedir la agenda de nuevo'); return }
  try {
    await conn.authState?.keys?.set?.({ 'app-state-sync-version': { critical_unblock_low: null } })
    await conn.resyncAppState(['critical_unblock_low'], true)
    console.log('📒 Agenda pedida a WhatsApp: ' + named() + ' contactos con nombre')
  } catch (e) { console.log('⚠️ No se pudo pedir la agenda a WhatsApp: ' + (e?.message || e)) }
}

export function attachContacts(conn) {
  try {
    conn.ev.on('contacts.upsert', list => (list || []).forEach(absorb))
    conn.ev.on('contacts.update', list => (list || []).forEach(absorb))
    conn.ev.on('messaging-history.set', ({ contacts }) => (contacts || []).forEach(absorb))
    conn.ev.on('lid-mapping.update', m => { if (m?.lid && m?.pn) absorb({ id: m.pn, lid: m.lid }) })
    // Baileys entrega el teléfono real en key.participantAlt cuando el remitente viene como LID
    const pair = (...js) => { const l = js.find(j => isLid(j)), p = js.find(j => isPn(j)); if (l && p) absorb({ id: p, lid: l }) }
    conn.ev.on('messages.upsert', ({ messages }) => { for (const m of messages || []) { const k = m?.key || {}; pair(k.participant, k.participantAlt); pair(k.remoteJid, k.remoteJidAlt) } })
    const grp = list => { for (const g of Array.isArray(list) ? list : []) for (const p of g?.participants || []) if (p && typeof p === 'object') pair(p.id, p.lid, p.phoneNumber) }
    conn.ev.on('groups.upsert', grp)
    conn.ev.on('groups.update', grp)
    conn.ev.on('connection.update', ({ connection }) => {
      if (connection === 'open' && named() < 5) setTimeout(() => askAgenda(conn), 15000)
    })
  } catch {}
}
