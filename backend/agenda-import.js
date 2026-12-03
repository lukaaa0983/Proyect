// Importación de la agenda personal del teléfono (la de la app Contactos), para mostrar sus nombres en el panel.
// WhatsApp no interviene: los nombres se guardan en bot/contactos.json, en este mismo servidor.
// Entradas: lista del selector de contactos de Chrome ([{name, tel}]) o el texto de un archivo .vcf exportado.

const onlyDigits = v => String(v == null ? "" : v).replace(/\D/g, "")

// Códigos de país de 2 cifras (los de 1 cifra son 1 y 7; el resto, de 3).
const CC2 = new Set("20 27 30 31 32 33 34 36 39 40 41 43 44 45 46 47 48 49 51 52 53 54 55 56 57 58 60 61 62 63 64 65 66 81 82 84 86 90 91 92 93 94 95 98".split(" "))
export function guessCc(ownDigits) {
  const d = onlyDigits(ownDigits)
  if (!d) return ""
  if (d[0] === "1" || d[0] === "7") return d[0]
  if (CC2.has(d.slice(0, 2))) return d.slice(0, 2)
  return d.slice(0, 3)
}

// Devuelve solo dígitos con código de país ("59892771455"), o "" si no parece un teléfono.
export function normalizeNumber(raw, cc) {
  let s = String(raw == null ? "" : raw).trim().replace(/^tel:/i, "").split(/[;,]/)[0]   // sin «tel:», extensiones ni pausas
  if (!s) return ""
  const plus = s.startsWith("+")
  let d = onlyDigits(s)
  if (!d) return ""
  cc = onlyDigits(cc)
  if (plus) { /* ya trae código de país */ }
  else if (d.startsWith("00")) d = d.slice(2)
  else {
    d = d.replace(/^0+/, "")                                   // prefijo troncal (092… → 92…)
    const intl = cc && d.startsWith(cc) && d.length >= 10      // «59892771455» sin «+»
    if (!intl) d = (cc || "") + d
  }
  return d.length >= 8 && d.length <= 15 ? d : ""
}

function qpDecode(v, charset) {
  const bytes = []
  for (let i = 0; i < v.length; i++) {
    if (v[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(v.slice(i + 1, i + 3))) { bytes.push(parseInt(v.slice(i + 1, i + 3), 16)); i += 2 }
    else for (const b of Buffer.from(v[i], "utf8")) bytes.push(b)
  }
  return Buffer.from(bytes).toString(/^(iso-8859-1|latin1)$/i.test(charset || "") ? "latin1" : "utf8")
}
const unescapeVcf = v => v.replace(/\\([,;nN\\])/g, (m, c) => (c === "n" || c === "N" ? " " : c))

// Lee un .vcf (2.1, 3.0 o 4.0): FN o N, varios TEL, acentos en quoted-printable y líneas plegadas.
export function parseVcf(text) {
  const raw = String(text || "").replace(/\r\n?/g, "\n")
  // 1) unir líneas plegadas (empiezan por espacio/tab) y continuaciones de quoted-printable (terminan en "=")
  const lines = []
  for (const l of raw.split("\n")) {
    const prev = lines[lines.length - 1]
    if (prev !== undefined && /^[ \t]/.test(l)) lines[lines.length - 1] = prev + l.slice(1)
    else if (prev !== undefined && /QUOTED-PRINTABLE/i.test(prev) && prev.endsWith("=")) lines[lines.length - 1] = prev.slice(0, -1) + l
    else lines.push(l)
  }
  const out = []
  let cur = null
  for (const line of lines) {
    const up = line.trim().toUpperCase()
    if (up === "BEGIN:VCARD") { cur = { fn: "", n: "", tel: [] }; continue }
    if (up === "END:VCARD") {
      if (cur) {
        const name = (cur.fn || cur.n).replace(/\s+/g, " ").trim()
        if (name && cur.tel.length) out.push({ name, tel: cur.tel })
      }
      cur = null; continue
    }
    if (!cur) continue
    const i = line.indexOf(":"); if (i < 1) continue
    const left = line.slice(0, i), value = line.slice(i + 1)
    const parts = left.split(";")
    const prop = parts[0].replace(/^.*\./, "").toUpperCase()          // quita «item1.»
    const params = parts.slice(1).join(";")
    const dec = v => (/ENCODING=QUOTED-PRINTABLE/i.test(params) ? qpDecode(v, (params.match(/CHARSET=([^;]+)/i) || [])[1]) : v)
    if (prop === "FN") cur.fn = unescapeVcf(dec(value))
    else if (prop === "N" && !cur.n) {
      const [fam = "", giv = "", mid = "", pre = "", suf = ""] = dec(value).split(";").map(unescapeVcf)
      cur.n = [pre, giv, mid, fam, suf].filter(Boolean).join(" ")
    } else if (prop === "TEL") { const t = dec(value).trim(); if (t) cur.tel.push(t) }
  }
  return out
}

// Convierte contactos [{name, tel[]}] en entradas [{pn, name}] (un número por entrada, sin repetidos).
export function buildEntries(list, cc) {
  const map = new Map()
  let skipped = 0
  for (const c of Array.isArray(list) ? list : []) {
    const name = String((c && c.name && (Array.isArray(c.name) ? c.name[0] : c.name)) || "").replace(/\s+/g, " ").trim().slice(0, 100)
    const tels = Array.isArray(c && c.tel) ? c.tel.slice(0, 10) : (c && c.tel ? [c.tel] : [])
    if (!name || !tels.length) { skipped++; continue }
    let any = false
    for (const t of tels) {
      const pn = normalizeNumber(t, cc)
      if (pn) { map.set(pn, name); any = true }
    }
    if (!any) skipped++
  }
  return { entries: [...map].map(([pn, name]) => ({ pn, name })), skipped }
}

export function registerAgendaImport(app, { getConn, getContacts, importAgenda }) {
  const own = () => { try { return onlyDigits(String(getConn()?.user?.id || "").split(":")[0].split("@")[0]) } catch { return "" } }

  app.get("/api/contacts/import-info", (req, res) => {
    let list = []
    try { list = getContacts() || [] } catch {}
    res.json({ ok: true, cc: guessCc(own()), total: list.length, named: list.filter(c => c.name).length })
  })

  app.post("/api/contacts/import", (req, res) => {
    try {
      const b = req.body || {}
      let list = Array.isArray(b.contacts) ? b.contacts : (typeof b.vcf === "string" ? parseVcf(b.vcf) : null)
      if (!list) return res.json({ ok: false, error: "No llegaron contactos ni un archivo .vcf" })
      if (list.length > 20000) return res.json({ ok: false, error: "Demasiados contactos (máximo 20 000 por importación)" })
      const cc = onlyDigits(b.cc) || guessCc(own())
      const { entries, skipped } = buildEntries(list, cc)
      if (!entries.length) return res.json({ ok: false, error: "No encontré contactos con nombre y teléfono válidos" + (cc ? "" : " (indica el código de país)") })
      const n = importAgenda(entries)
      res.json({ ok: true, contacts: list.length, numbers: n, skipped, cc })
    } catch (e) { res.json({ ok: false, error: e?.message || "Error" }) }
  })
}
