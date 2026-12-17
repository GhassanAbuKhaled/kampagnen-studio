/**
 * Where the campaign records live in the prototype: the browser's
 * localStorage, so the studio, the landing page in its own tab and the
 * preview in the phone frame all read the same record. No database migration
 * for the demo; in production this file becomes a table `campaigns`.
 */
import { useSyncExternalStore } from 'react'
import type { Kampagne } from './record'

const KEY = 'kampagnen-studio.kampagnen.v1'
const CHANGED = 'kampagnen-geaendert'

type Records = Record<string, Kampagne>

/** What the page says when saveCampaign returns false. */
export const NOT_SAVED =
  'Dieser Browser speichert keine Daten. Bitte Website-Daten für diese Seite erlauben und noch einmal versuchen.'

let cachedRaw: string | null = null
let cached: Records = {}

/** The stored text, or null when there is none or the browser blocks storage (reading localStorage then throws). */
function readRaw(): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** Parses only when the stored text changed, so React gets the same object back. */
function readAll(): Records {
  const raw = readRaw()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cached = raw ? (JSON.parse(raw) as Records) : {}
    } catch {
      cached = {}
    }
  }
  return cached
}

/** False when the browser blocks storage or it is full: then nothing was saved. */
function writeAll(records: Records): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(records))
  } catch {
    return false
  }
  // Other tabs and the preview frame hear the "storage" event; this page hears its own.
  window.dispatchEvent(new Event(CHANGED))
  return true
}

export function getCampaign(id: string): Kampagne | null {
  return readAll()[id] ?? null
}

export function latestCampaign(): Kampagne | null {
  return Object.values(readAll()).sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm))[0] ?? null
}

/** True when the record is saved; false when the browser does not store data. */
export function saveCampaign(campaign: Kampagne): boolean {
  return writeAll({ ...readAll(), [campaign.id]: campaign })
}

export function updateCampaign(id: string, change: (campaign: Kampagne) => Kampagne): boolean {
  const current = getCampaign(id)
  return current ? saveCampaign(change(current)) : false
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) onChange()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(CHANGED, onChange)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(CHANGED, onChange)
  }
}

/** The record with this id, or the newest one when no id is given; null when there is none. */
export function useCampaign(id?: string | null): Kampagne | null {
  return useSyncExternalStore(
    subscribe,
    () => (id ? getCampaign(id) : latestCampaign()),
    () => null,
  )
}
