import fs from 'node:fs'

const packageFile = new URL('../node_modules/@whiskeysockets/baileys/package.json', import.meta.url)
const targetFile = new URL('../node_modules/@whiskeysockets/baileys/lib/Socket/messages-send.js', import.meta.url)

if (!fs.existsSync(packageFile) || !fs.existsSync(targetFile)) {
  throw new Error('Baileys no está instalado. No se aplicó el parche.')
}

const version = JSON.parse(fs.readFileSync(packageFile, 'utf8')).version
if (version !== '7.0.2') {
  throw new Error(`Versión inesperada de Baileys: ${version}. Se esperaba 7.0.2.`)
}

const oldLine = 'const mediaType = getMediaType(message);'
const newLine = 'const mediaType = getMediaType(normalizeMessageContent(message) || message);'

const source = fs.readFileSync(targetFile, 'utf8')

if (source.includes(newLine)) {
  console.log('ViewOnce: corrección ya aplicada.')
} else {
  const count = source.split(oldLine).length - 1

  if (count !== 1 || !source.includes('normalizeMessageContent')) {
    throw new Error('No se encontró el código esperado. No se modificó Baileys.')
  }

  const updated = source.replace(oldLine, newLine)
  fs.writeFileSync(targetFile, updated)
  console.log('ViewOnce: corrección aplicada correctamente.')
}
