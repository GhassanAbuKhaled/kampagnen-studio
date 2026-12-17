/**
 * The README screenshots: Onboarding (open points, then cleared), the three
 * tabs of the campaign, and the landing page on a phone.
 *
 *   1. npm run dev
 *   2. node scripts/screenshots.mjs [output folder]
 *
 * It walks the demo like a visitor: the recorded run, both open points
 * cleared by hand, „Landingpage & Creatives erzeugen". Nothing leaves the
 * browser; the campaign lives in the browser context of this script only.
 */
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:5173/kampagnen-studio/'
const OUT = process.argv[2] ?? 'docs/screenshots'

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const problems = []
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
page.on('pageerror', (error) => problems.push(error.message))
const shot = async (target, name) => {
  await target.screenshot({ path: `${OUT}/${name}.png` })
  console.log(`  ${OUT}/${name}.png`)
}

await page.goto(`${BASE}#/onboarding`)
await page.getByRole('button', { name: 'Kundendaten auslesen' }).click()
await page.getByRole('heading', { name: 'Kundendaten zur Prüfung' }).waitFor({ timeout: 15_000 })
await page.waitForTimeout(600)
await shot(page, 'onboarding-offen')

await page.getByRole('button', { name: '3.800 € gilt' }).click()
await page.getByPlaceholder('zum Beispiel: Früh- und Spätdienst').fill('Früh- und Spätdienst')
await page.getByRole('button', { name: 'Übernehmen' }).click()
await page.evaluate(() => window.scrollTo({ top: 0 }))
await page.waitForTimeout(600)
await shot(page, 'onboarding-bereit')

await page.getByRole('button', { name: 'Landingpage & Creatives erzeugen' }).click()
await page.getByRole('heading', { name: 'Landingpage & Creatives' }).waitFor({ timeout: 15_000 })
// Let the toast go, so it does not cover the header.
await page.waitForTimeout(5_000)
await shot(page, 'kampagne-landingpage')
await page.getByRole('tab', { name: 'Creatives' }).click()
await page.waitForTimeout(800)
await shot(page, 'kampagne-creatives')
await page.getByRole('tab', { name: 'Freigabe' }).click()
await page.waitForTimeout(800)
await shot(page, 'kampagne-freigabe')

const id = page.url().split('#/kampagne/')[1].split('?')[0]
const phone = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  storageState: await context.storageState(),
})
const landing = await phone.newPage()
landing.on('pageerror', (error) => problems.push(error.message))
await landing.goto(`${BASE}landingpage.html?kampagne=${id}`)
await landing.getByRole('button', { name: 'Bewerbung absenden' }).waitFor({ timeout: 15_000 })
await landing.waitForTimeout(800)
await shot(landing, 'landingpage-handy')

await browser.close()
if (problems.length > 0) {
  console.log('\nProblems:')
  for (const problem of problems) console.log(`  ${problem}`)
  process.exitCode = 1
}
