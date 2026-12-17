/**
 * The recorded run: what "Kundendaten auslesen" does in the public demo.
 *
 * A real run sends both texts to the n8n workflow, which asks the AI and
 * checks its answer in code. That costs money per run, so the public page
 * plays back the answer of a real run with exactly the example texts
 * (EXAMPLE_ANSWER) after a short wait. No request leaves the browser.
 */
import type { CustomerData } from './customer-data-schema'
import { EXAMPLE_ANSWER } from './customer-data.fixture'

/** A real run takes 10 to 15 seconds; the replay is shorter, long enough to watch the run strip. */
export const RECORDED_RUN_MS = 5000

function abortError(): DOMException {
  return new DOMException('Der Lauf wurde abgebrochen.', 'AbortError')
}

/** The recorded answer after the recorded run time. Rejects with an AbortError when the signal aborts. */
export function replayExtraction(signal?: AbortSignal, delayMs = RECORDED_RUN_MS): Promise<CustomerData> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError())
      return
    }
    const onAbort = () => {
      clearTimeout(timer)
      reject(abortError())
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve(EXAMPLE_ANSWER)
    }, delayMs)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}
