import { describe, expect, it } from 'vitest'
import { nameOrDemo, readName } from './demo-name'

describe('the name of the person at the screen', () => {
  it('uses "Demo" for an empty or blank name', () => {
    expect(nameOrDemo('')).toBe('Demo')
    expect(nameOrDemo('   ')).toBe('Demo')
    expect(nameOrDemo(null)).toBe('Demo')
    expect(nameOrDemo(undefined)).toBe('Demo')
  })

  it('trims the name and cuts it at 60 characters', () => {
    expect(nameOrDemo('  Alex ')).toBe('Alex')
    expect(nameOrDemo('x'.repeat(80))).toHaveLength(60)
  })

  it('reads the stored name', () => {
    expect(readName({ getItem: (key) => (key === 'kundendaten-check.name' ? 'Alex' : null) })).toBe('Alex')
  })

  it('reads nothing when no name is stored or there is no storage', () => {
    expect(readName({ getItem: () => null })).toBe('')
    expect(readName(undefined)).toBe('')
  })

  it('reads nothing, without crashing, when storage is blocked', () => {
    expect(
      readName({
        getItem: () => {
          throw new Error('SecurityError')
        },
      }),
    ).toBe('')
  })
})
