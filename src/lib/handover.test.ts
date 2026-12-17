import { describe, expect, it } from 'vitest'
import { EXAMPLE_ANSWER, EXAMPLE_DECISIONS } from './customer-data.fixture'
import { createHandover, handoverFileName, MAX_HANDOVER_CHARS, parseHandover, type Handover } from './handover'

const AM = new Date('2026-12-10T09:30:00Z')
const example = createHandover(EXAMPLE_ANSWER, EXAMPLE_DECISIONS, 'Demo', AM)

/** The example with another facility name, as the workflow would have read it. */
function withName(name: string): Handover {
  return {
    ...example,
    daten: {
      ...example.daten,
      felder: example.daten.felder.map((field) =>
        field.key === 'einrichtung_name'
          ? { ...field, angaben: field.angaben.map((entry) => ({ ...entry, wert: name, anzeige: name })) }
          : field,
      ),
    },
  }
}

describe('the handover file', () => {
  it('holds the format tag, the data, the decisions and who confirmed them, and when', () => {
    expect(example.format).toBe('kundendaten/v1')
    expect(example.daten).toBe(EXAMPLE_ANSWER)
    expect(example.entscheidungen).toBe(EXAMPLE_DECISIONS)
    expect(example.bestaetigt).toEqual({ von: 'Demo', am: '2026-12-10T09:30:00.000Z' })
  })

  it('writes the example file that Kampagnen-Studio loads', async () => {
    await expect(JSON.stringify(example, null, 2) + '\n').toMatchFileSnapshot('../../public/beispiel-kundendaten.json')
  })

  it('names the file after the facility and the day of confirmation', () => {
    expect(handoverFileName(example)).toBe('kundendaten-haus-kranichwiese-2026-12-10.json')
  })

  it('keeps the file name ASCII-safe', () => {
    expect(handoverFileName(withName('Pflegeheim Größe & Söhne'))).toBe(
      'kundendaten-pflegeheim-groesse-soehne-2026-12-10.json',
    )
  })

  it('takes the facility name a person decided over the one the workflow read', () => {
    const decided = {
      ...example,
      entscheidungen: { ...EXAMPLE_DECISIONS, einrichtung_name: { wert: 'Haus am See', art: 'gewaehlt' as const } },
    }
    expect(handoverFileName(decided)).toBe('kundendaten-haus-am-see-2026-12-10.json')
  })

  it('reads back what it writes', () => {
    expect(parseHandover(JSON.stringify(example))).toEqual({ ok: true, handover: example })
  })
})

describe('a file that cannot be used', () => {
  it.each([
    ['not JSON', '{kaputt', 'Die Datei ist kein gültiges JSON.'],
    [
      'another format',
      JSON.stringify({ ...example, format: 'x/v9' }),
      'Das ist keine Kundendaten-Datei aus dem Kundendaten-Check (Format „kundendaten/v1“ fehlt).',
    ],
    [
      'JSON that is not an object',
      '[1, 2]',
      'Das ist keine Kundendaten-Datei aus dem Kundendaten-Check (Format „kundendaten/v1“ fehlt).',
    ],
    [
      'broken data',
      JSON.stringify({ ...example, daten: { felder: [] } }),
      'Die Kundendaten in der Datei sind unvollständig oder beschädigt.',
    ],
    [
      'a decision of an unknown kind',
      JSON.stringify({ ...example, entscheidungen: { gehalt_von: { wert: '3.800 €', art: 'geraten' } } }),
      'Die Kundendaten in der Datei sind unvollständig oder beschädigt.',
    ],
    [
      'no one who confirmed',
      JSON.stringify({ ...example, bestaetigt: { von: '  ', am: '2026-12-10T09:30:00.000Z' } }),
      'Die Kundendaten in der Datei sind unvollständig oder beschädigt.',
    ],
    [
      'open points',
      JSON.stringify(createHandover(EXAMPLE_ANSWER, {}, 'Demo', AM)),
      'In den Kundendaten sind noch 2 Punkte offen. Bitte zuerst im Kundendaten-Check klären.',
    ],
    [
      'one open point',
      JSON.stringify(createHandover(EXAMPLE_ANSWER, { gehalt_von: EXAMPLE_DECISIONS.gehalt_von }, 'Demo', AM)),
      'In den Kundendaten ist noch 1 Punkt offen. Bitte zuerst im Kundendaten-Check klären.',
    ],
    [
      'too large',
      'x'.repeat(MAX_HANDOVER_CHARS + 1),
      'Die Datei ist zu groß. Eine Kundendaten-Datei hat höchstens 1 MB.',
    ],
  ])('refuses %s with a clear message', (_, text, message) => {
    expect(parseHandover(text)).toEqual({ ok: false, message })
  })
})
