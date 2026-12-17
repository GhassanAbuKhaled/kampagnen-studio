import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { EXAMPLE_ANSWER, EXAMPLE_DECISIONS } from '@/lib/customer-data.fixture'
import { createCampaign } from './record'
import { getCampaign, latestCampaign, saveCampaign } from './store'

/** Like Safari or Chrome with "block all cookies": even reading window.localStorage throws. */
function blockStorage() {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    },
  })
}

function memoryStorage() {
  const items = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
    },
  })
}

const campaign = () => createCampaign(EXAMPLE_ANSWER, EXAMPLE_DECISIONS, 'Demo')

beforeEach(() => {
  Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() })
})

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'localStorage')
  Reflect.deleteProperty(globalThis, 'window')
})

describe('campaign store', () => {
  it('saves a campaign and reads it back', () => {
    memoryStorage()
    const record = campaign()
    expect(saveCampaign(record)).toBe(true)
    expect(getCampaign(record.id)?.id).toBe(record.id)
  })

  it('reads no campaign when the browser blocks storage', () => {
    blockStorage()
    expect(getCampaign('gibtsnicht')).toBeNull()
    expect(latestCampaign()).toBeNull()
  })

  it('reports that it could not save when the browser blocks storage', () => {
    blockStorage()
    expect(saveCampaign(campaign())).toBe(false)
  })
})
