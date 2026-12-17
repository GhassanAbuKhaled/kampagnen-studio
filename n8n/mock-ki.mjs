// Kundendaten-Check: Test-Server, der die Claude-API nachahmt.
//
// Damit läuft der Workflow „Kundendaten auslesen“ lokal ohne API-Schlüssel und
// ohne Kosten, auch die Fehlerfälle. Im Modus „ok“ antwortet er mit der
// aufgezeichneten KI-Antwort zum Beispiel (src/lib/customer-data.fixture.ts).
// Kein Teil der Demo selbst.
//
//   Start:  node n8n/mock-ki.mjs [modus]     (oder: npm run n8n:mock-ki)
//   Modi:   ok (Standard) | einmal-ungueltig | ungueltig | ablehnung | fehler
//
// In n8n/.env dazu setzen und n8n neu starten (npm run n8n:start):
//   ANTHROPIC_BASE_URL=http://host.docker.internal:8787
import { createServer } from 'node:http'
// Node 24 liest die TypeScript-Datei direkt.
import { EXAMPLE_AI_REPLY } from '../src/lib/customer-data.fixture.ts'

const PORT = 8787

// Gleiche Form wie eine echte Antwort der Messages API.
const nachricht = (text, stopReason = 'end_turn') => ({
  id: 'msg_test',
  type: 'message',
  role: 'assistant',
  model: 'test',
  content: text === null ? [] : [{ type: 'text', text }],
  stop_reason: stopReason,
  usage: { input_tokens: 0, output_tokens: 0 },
})

/**
 * Die Antwort auf eine Anfrage: [HTTP-Status, Body].
 * aufruf zählt ab 1; „einmal-ungueltig“ ist bei jedem ungeraden Aufruf ungültig.
 */
export function antwort(_anfrage, modus, aufruf) {
  if (modus === 'fehler') return [500, { type: 'error', error: { type: 'api_error', message: 'Testfehler' } }]
  if (modus === 'ablehnung') return [200, nachricht(null, 'refusal')]
  if (modus === 'ungueltig') return [200, nachricht('{"einrichtung_name": [')]
  if (modus === 'einmal-ungueltig' && aufruf % 2 === 1) return [200, nachricht('kein JSON')]
  return [200, nachricht(JSON.stringify(EXAMPLE_AI_REPLY))]
}

if (import.meta.main) {
  const modus = process.argv[2] ?? 'ok'
  let aufrufe = 0
  createServer((request, response) => {
    let text = ''
    request.on('data', (teil) => (text += teil))
    request.on('end', () => {
      let anfrage = null
      try {
        anfrage = JSON.parse(text)
      } catch {
        // Ohne lesbare Anfrage gilt die Standardantwort.
      }
      aufrufe += 1
      const [status, body] = antwort(anfrage, modus, aufrufe)
      console.log(`${request.method} ${request.url} -> ${status} (${modus})`)
      response.writeHead(status, { 'content-type': 'application/json' })
      response.end(JSON.stringify(body))
    })
  }).listen(PORT, () => console.log(`Test-KI läuft auf Port ${PORT}, Modus: ${modus}`))
}
