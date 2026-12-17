/**
 * The example campaign: the recorded answer of step 3 with the two open points
 * cleared the way the demo clears them (3.800 € gilt, Früh- und Spätdienst).
 * Used by the creative export, the screenshots and the landing page with
 * "?beispiel", so they work in a fresh browser.
 */
import { EXAMPLE_ANSWER, EXAMPLE_DECISIONS } from '@/lib/customer-data.fixture'
import { createCampaign, type Kampagne } from './record'

export { EXAMPLE_DECISIONS }

export const EXAMPLE_ID = 'beispiel'

export function exampleCampaign(): Kampagne {
  return createCampaign(EXAMPLE_ANSWER, EXAMPLE_DECISIONS, 'Demo', new Date('2026-12-10T09:30:00Z'), EXAMPLE_ID)
}
