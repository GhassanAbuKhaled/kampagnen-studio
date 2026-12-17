import { Loader2Icon, SparklesIcon } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router'
import type { ShellContext } from '@/components/app-shell'
import { RunLog } from '@/components/run-log'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { CustomerData } from '@/lib/customer-data-schema'
import { REPO_URL } from '@/lib/links'
import { EXAMPLE_FRAGEBOGEN, EXAMPLE_TRANSKRIPT } from '@/lib/onboarding-example'

const loadReviewStage = () => import('./review-stage')
const ReviewStage = lazy(() => loadReviewStage().then((module) => ({ default: module.ReviewStage })))

/** Both text fields: the same height, tied to the window, so the button below stays in view. */
const TEXT_FIELD =
  'scrollbar-quiet field-sizing-fixed h-[calc(100dvh-31rem)] min-h-56 resize-none border-linen-300 bg-linen leading-relaxed md:text-[0.9375rem]'

/**
 * The questionnaire and the transcript of the onboarding call become checked
 * customer data. In this public demo the run is a recording of a real run of
 * the n8n workflow with exactly these texts (see lib/replay); a person clears
 * what is open, and confirming creates the campaign on the tab "Kampagne".
 */
export function OnboardingPage() {
  const { name } = useOutletContext<ShellContext>()
  const [running, setRunning] = useState(false)
  const [data, setData] = useState<CustomerData | null>(null)
  /** Counts the runs: a new run starts the review with no decisions. */
  const [run, setRun] = useState(0)
  const pending = useRef<AbortController | null>(null)

  // A visitor who leaves during the run stops it; nothing updates a page that is gone.
  useEffect(() => () => pending.current?.abort(), [])

  async function start(event: FormEvent) {
    event.preventDefault()
    if (running) return
    const controller = new AbortController()
    pending.current = controller
    setRunning(true)
    try {
      // The review loads while the run strip runs.
      const [{ replayExtraction }] = await Promise.all([import('@/lib/replay'), loadReviewStage()])
      const answer = await replayExtraction(controller.signal)
      setData(answer)
      setRun((count) => count + 1)
      setRunning(false)
      // The result starts with its open points: show it from the top.
      window.scrollTo({ top: 0 })
    } catch {
      // Aborted: the page is gone. A failed chunk load leaves the button ready for another try.
      if (!controller.signal.aborted) setRunning(false)
    }
  }

  if (data) {
    return (
      <Suspense>
        <ReviewStage key={run} data={data} name={name} onRestart={() => setData(null)} />
      </Suspense>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-4xl">Kundendaten aus Fragebogen und Gespräch</h1>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
          Aus dem ausgefüllten Fragebogen und dem Onboarding-Gespräch werden geprüfte Kundendaten für Landingpage und
          Anzeigen. Die KI liest nur aus, der Code prüft jedes Zitat, und ein Mensch klärt, was offen ist.
        </p>
      </div>

      <form onSubmit={start} className="rounded-2xl border border-linen-300 bg-card p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block font-semibold">Fragebogen</span>
            <Textarea value={EXAMPLE_FRAGEBOGEN} readOnly spellCheck={false} className={TEXT_FIELD} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-semibold">Transkript des Onboarding-Gesprächs</span>
            <Textarea value={EXAMPLE_TRANSKRIPT} readOnly spellCheck={false} className={TEXT_FIELD} />
          </label>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Die Demo spielt einen echten Lauf des n8n-Workflows ab, aufgezeichnet mit genau diesen Texten. Deshalb lassen
          sich die Texte hier nicht ändern. Eigene Texte: Workflow lokal starten, siehe{' '}
          <a
            href={`${REPO_URL}#den-n8n-workflow-laufen-lassen`}
            target="_blank"
            rel="noreferrer"
            className="focus-ring rounded-sm font-medium text-foreground underline underline-offset-4"
          >
            README
          </a>
          .
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button type="submit" size="lg" disabled={running}>
            {running ? (
              <Loader2Icon className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <SparklesIcon aria-hidden="true" />
            )}
            {running ? 'Wird ausgelesen' : 'Kundendaten auslesen'}
          </Button>
          {running ? (
            <RunLog />
          ) : (
            <>
              <span className="rounded-full border border-petrol-300 px-3 py-1 text-sm font-semibold text-petrol-800">
                Aufgezeichneter Lauf
              </span>
              <p className="text-sm text-muted-foreground">Dauert etwa 5 Sekunden. Es wird keine KI gefragt.</p>
            </>
          )}
        </div>
      </form>
    </div>
  )
}
