/**
 * The mock AI (n8n/mock-ki.mjs) stands in for the Claude API, so the workflow
 * runs locally without a key and without cost. These tests feed its answers
 * into the workflow's own format check.
 */
import { describe, expect, it } from 'vitest'
import { antwort } from '../../n8n/mock-ki.mjs'
import { EXAMPLE_AI_REPLY } from '../../src/lib/customer-data.fixture.ts'
import { EXAMPLE_FRAGEBOGEN, EXAMPLE_TRANSKRIPT } from '../../src/lib/onboarding-example.ts'
import { loadWorkflow } from './workflow-file.ts'

const { runCode } = loadWorkflow('kundendaten-auslesen.json')

interface Message {
  stop_reason: string
  content: { type: string; text: string }[]
}

/** What the workflow's node "KI-Antwort prüfen" says about one answer of the mock. */
function formatCheck(body: unknown): { gueltig: boolean } {
  const prompt = runCode('Prompt bauen', {
    input: [{ body: { fragebogen: EXAMPLE_FRAGEBOGEN, transkript: EXAMPLE_TRANSKRIPT } }],
  })
  return runCode('KI-Antwort prüfen', { input: [body], nodes: { 'Prompt bauen': prompt }, runIndex: 0 }) as unknown as {
    gueltig: boolean
  }
}

describe('mock AI', () => {
  it('answers the workflow with the recorded AI reply in mode "ok"', () => {
    const [status, body] = antwort({}, 'ok', 1) as [number, Message]
    expect(status).toBe(200)
    expect(JSON.parse(body.content[0].text)).toEqual(EXAMPLE_AI_REPLY)
  })

  it('passes the workflow format check with that reply', () => {
    const [, body] = antwort({}, 'ok', 1)
    expect(formatCheck(body).gueltig).toBe(true)
  })

  it('fails the format check in mode "ungueltig"', () => {
    const [status, body] = antwort({}, 'ungueltig', 1)
    expect(status).toBe(200)
    expect(formatCheck(body).gueltig).toBe(false)
  })

  it('is invalid on the first call and valid on the second in mode "einmal-ungueltig"', () => {
    expect(formatCheck(antwort({}, 'einmal-ungueltig', 1)[1]).gueltig).toBe(false)
    expect(formatCheck(antwort({}, 'einmal-ungueltig', 2)[1]).gueltig).toBe(true)
  })

  it('refuses in mode "ablehnung" and fails with 500 in mode "fehler"', () => {
    expect((antwort({}, 'ablehnung', 1)[1] as Message).stop_reason).toBe('refusal')
    expect(antwort({}, 'fehler', 1)[0]).toBe(500)
  })
})
