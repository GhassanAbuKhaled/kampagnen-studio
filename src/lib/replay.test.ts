import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EXAMPLE_ANSWER } from './customer-data.fixture'
import { replayExtraction } from './replay'

describe('the recorded run', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('answers with the recorded answer after the recorded run time, not before', async () => {
    let answer: unknown = null
    void replayExtraction().then((data) => (answer = data))

    await vi.advanceTimersByTimeAsync(4999)
    expect(answer).toBeNull()

    await vi.advanceTimersByTimeAsync(1)
    expect(answer).toEqual(EXAMPLE_ANSWER)
  })

  it('stops when the visitor leaves: an aborted signal rejects with an AbortError', async () => {
    const controller = new AbortController()
    const run = replayExtraction(controller.signal)
    controller.abort()
    await expect(run).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('does not start at all when the signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(replayExtraction(controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
})
