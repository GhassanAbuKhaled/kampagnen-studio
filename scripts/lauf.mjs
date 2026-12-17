/**
 * Runs the workflow "Kundendaten auslesen" on the local n8n and prints what it
 * found: every field with its status, then the open points.
 *
 *   node scripts/lauf.mjs                              the example texts of the page
 *   node scripts/lauf.mjs fragebogen.txt transkript.txt   your own texts
 *
 * Needs n8n running with the workflow imported (npm run n8n:start, n8n:import)
 * and N8N_WEBHOOK_SECRET in n8n/.env. With the mock AI (npm run n8n:mock-ki)
 * the run is free; with a real ANTHROPIC_API_KEY every run is a paid AI call.
 */
import { readFileSync } from 'node:fs'
// Node 24 reads the TypeScript file as it is.
import { EXAMPLE_FRAGEBOGEN, EXAMPLE_TRANSKRIPT } from '../src/lib/onboarding-example.ts'

const URL = process.env.N8N_URL ?? 'http://localhost:5678/webhook/kundendaten-auslesen'

function secretFromEnvFile() {
  let text = ''
  try {
    text = readFileSync(new globalThis.URL('../n8n/.env', import.meta.url), 'utf8')
  } catch {
    return ''
  }
  const line = text.split('\n').find((entry) => entry.startsWith('N8N_WEBHOOK_SECRET='))
  return line ? line.slice('N8N_WEBHOOK_SECRET='.length).trim() : ''
}

const [fragebogenFile, transkriptFile] = process.argv.slice(2)
if (fragebogenFile && !transkriptFile) {
  console.error('Bitte beide Dateien angeben: node scripts/lauf.mjs fragebogen.txt transkript.txt')
  process.exit(2)
}
const fragebogen = fragebogenFile ? readFileSync(fragebogenFile, 'utf8') : EXAMPLE_FRAGEBOGEN
const transkript = transkriptFile ? readFileSync(transkriptFile, 'utf8') : EXAMPLE_TRANSKRIPT

const secret = process.env.N8N_WEBHOOK_SECRET ?? secretFromEnvFile()
if (!secret) {
  console.error('N8N_WEBHOOK_SECRET fehlt: in n8n/.env setzen (Vorlage: n8n/.env.example).')
  process.exit(2)
}

console.log(`POST ${URL} …`)
const started = performance.now()
let response
try {
  response = await fetch(URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-webhook-secret': secret },
    body: JSON.stringify({ fragebogen, transkript }),
  })
} catch (error) {
  console.error(`n8n ist nicht erreichbar (${error.cause?.code ?? error.message}). Läuft npm run n8n:start?`)
  process.exit(1)
}
const seconds = ((performance.now() - started) / 1000).toFixed(1)
const body = await response.text()

if (!response.ok) {
  console.error(`HTTP ${response.status} nach ${seconds} s\n${body}`)
  process.exit(1)
}

const data = JSON.parse(body)
console.log(`HTTP ${response.status} nach ${seconds} s\n`)
for (const field of data.felder) {
  const values = field.angaben.map((entry) => `${entry.anzeige} (${entry.quelle})`).join(' | ') || '–'
  console.log(`${field.status.padEnd(12)} ${`${field.gruppe}: ${field.name}`.padEnd(34)} ${values}`)
}
console.log(`\nOffene Punkte: ${data.offene_punkte.length}`)
for (const point of data.offene_punkte) console.log(`- ${point.art}: ${point.feld}\n  ${point.frage}`)
