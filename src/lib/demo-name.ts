/**
 * The name of the person at the screen. There is no login, so a small field
 * in the header says who confirmed the data. It is kept in this browser only.
 */
import { useState } from 'react'

export const DEFAULT_NAME = 'Demo'
export const NAME_MAX = 60
export const NAME_KEY = 'kundendaten-check.name'

/** The name as it goes into the record: trimmed, at most 60 characters, "Demo" when empty. */
export function nameOrDemo(value: string | null | undefined): string {
  return (value ?? '').trim().slice(0, NAME_MAX).trim() || DEFAULT_NAME
}

/** The stored name, or "" when there is none or the browser blocks storage. */
export function readName(storage: Pick<Storage, 'getItem'> | undefined): string {
  try {
    return storage?.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

/** Even reading window.localStorage throws in some browsers when storage is blocked. */
function browserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

/** The name as typed (may be empty), and a setter that also keeps it in this browser. */
export function useDemoName(): [string, (value: string) => void] {
  const [name, setName] = useState(() => readName(browserStorage()))
  function update(value: string) {
    setName(value)
    try {
      browserStorage()?.setItem(NAME_KEY, value)
    } catch {
      // Storage blocked: the name still works until the page is closed.
    }
  }
  return [name, update]
}
