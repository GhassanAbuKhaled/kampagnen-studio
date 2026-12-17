/**
 * The handover file "kundendaten/v1": confirmed customer data as one JSON file.
 *
 * The Kundendaten-Check writes it once every open point is cleared; the
 * Kampagnen-Studio reads it and builds landing page and ads from it. The two
 * projects share no code and no storage, only this format. This file is the
 * same, byte for byte, in both repositories.
 */
import { z } from 'zod'
import { reviewOf, type Decisions } from './customer-data'
import { customerDataSchema, type CustomerData } from './customer-data-schema'

export const HANDOVER_FORMAT = 'kundendaten/v1'

/** A real file is a few dozen KB. Anything far larger is not one of ours. */
export const MAX_HANDOVER_CHARS = 1_000_000

export interface Handover {
  format: typeof HANDOVER_FORMAT
  /** What the workflow read, with its checks: fields, open points, both original texts. */
  daten: CustomerData
  /** What a person decided for each point the workflow marked. */
  entscheidungen: Decisions
  /** Who confirmed the data, and when (ISO date). */
  bestaetigt: { von: string; am: string }
}

const decisionSchema = z.object({
  wert: z.string(),
  art: z.enum(['gewaehlt', 'eingetragen', 'geprueft']),
})

export const handoverSchema = z.object({
  format: z.literal(HANDOVER_FORMAT),
  daten: customerDataSchema,
  entscheidungen: z.record(z.string(), decisionSchema),
  bestaetigt: z.object({ von: z.string().trim().min(1), am: z.iso.datetime() }),
})

export function createHandover(
  daten: CustomerData,
  entscheidungen: Decisions,
  von: string,
  now: Date = new Date(),
): Handover {
  return { format: HANDOVER_FORMAT, daten, entscheidungen, bestaetigt: { von, am: now.toISOString() } }
}

/** "Haus Kranichwiese" -> "haus-kranichwiese": safe in a file name on every system. */
function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** kundendaten-<facility>-<day of confirmation>.json */
export function handoverFileName(handover: Handover): string {
  const read = handover.daten.felder.find((field) => field.key === 'einrichtung_name')?.angaben[0]?.anzeige
  const facility = slug(handover.entscheidungen.einrichtung_name?.wert ?? read ?? '') || 'kunde'
  return `kundendaten-${facility}-${handover.bestaetigt.am.slice(0, 10)}.json`
}

export type ParseResult = { ok: true; handover: Handover } | { ok: false; message: string }

const MESSAGES = {
  tooLarge: 'Die Datei ist zu groß. Eine Kundendaten-Datei hat höchstens 1 MB.',
  notJson: 'Die Datei ist kein gültiges JSON.',
  notOurs: 'Das ist keine Kundendaten-Datei aus dem Kundendaten-Check (Format „kundendaten/v1“ fehlt).',
  broken: 'Die Kundendaten in der Datei sind unvollständig oder beschädigt.',
}

function openMessage(count: number): string {
  const points = count === 1 ? 'ist noch 1 Punkt' : `sind noch ${count} Punkte`
  return `In den Kundendaten ${points} offen. Bitte zuerst im Kundendaten-Check klären.`
}

/** Checks a file's text step by step and says in plain words what is wrong with it. */
export function parseHandover(text: string): ParseResult {
  if (text.length > MAX_HANDOVER_CHARS) return { ok: false, message: MESSAGES.tooLarge }

  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return { ok: false, message: MESSAGES.notJson }
  }

  const format = typeof value === 'object' && value !== null ? (value as { format?: unknown }).format : undefined
  if (format !== HANDOVER_FORMAT) return { ok: false, message: MESSAGES.notOurs }

  const parsed = handoverSchema.safeParse(value)
  if (!parsed.success) return { ok: false, message: MESSAGES.broken }

  const review = reviewOf(parsed.data.daten, parsed.data.entscheidungen)
  if (!review.ready) return { ok: false, message: openMessage(review.openCount) }

  return { ok: true, handover: parsed.data }
}
