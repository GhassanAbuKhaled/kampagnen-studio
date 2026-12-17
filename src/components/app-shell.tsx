import { cn } from 'cn'
import { NavLink, Outlet } from 'react-router'
import { Input } from '@/components/ui/input'
import { Toaster } from '@/components/ui/sonner'
import { NAME_MAX, useDemoName } from '@/lib/demo-name'
import { REPO_URL } from '@/lib/links'

/** What every page inside the shell gets: the name typed in the header (may be empty). */
export interface ShellContext {
  name: string
}

/** The mark: a sheet with a tick, the honey accent on the tick. */
function Mark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <rect
        x="4"
        y="3"
        width="16"
        height="18"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
      <path
        d="m8.5 12.5 2.5 2.5 5-5.5"
        fill="none"
        stroke="var(--honey)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'focus-ring relative flex h-11 items-center rounded-sm px-1 text-sm font-medium whitespace-nowrap transition-colors sm:h-14',
    'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full',
    isActive ? 'text-chalk after:bg-honey' : 'text-chalk-muted hover:text-chalk',
  )

/** Demo strip, header with the two tabs, the page, toasts. No login: the name field says who confirms and approves. */
export function AppShell() {
  const [name, setName] = useDemoName()
  return (
    <div className="flex min-h-dvh flex-col">
      <p role="note" className="bg-honey px-4 py-1 text-center text-[0.8125rem] leading-5 font-medium text-petrol-950">
        Demo – fiktiver Kunde, fiktive Daten
      </p>
      {/* On a phone the tabs get their own row under the brand, and the header scrolls away. */}
      <header className="on-petrol z-40 bg-petrol-900 text-chalk sm:sticky sm:top-0">
        <div className="mx-auto flex w-full max-w-[84rem] flex-wrap items-center gap-x-3 px-4 sm:flex-nowrap sm:gap-x-6">
          <a
            href="#/onboarding"
            className="focus-ring flex h-14 shrink-0 items-center gap-2.5 rounded-md whitespace-nowrap"
          >
            <Mark />
            <span className="font-display text-[1.2rem] leading-none tracking-tight">Kampagnen-Studio</span>
          </a>

          <nav
            aria-label="Bereiche"
            className="scrollbar-none order-last flex w-full min-w-0 gap-5 overflow-x-auto border-t border-white/10 sm:order-none sm:w-auto sm:flex-1 sm:border-t-0"
          >
            <NavLink to="/onboarding" className={navClass}>
              Onboarding
            </NavLink>
            <NavLink to="/kampagne" className={navClass}>
              Kampagne
            </NavLink>
          </nav>

          <div className="ml-auto flex min-w-0 items-center gap-4">
            <label className="flex min-w-0 items-center gap-2 text-sm whitespace-nowrap text-chalk-muted">
              <span className="sm:hidden">Name</span>
              <span className="hidden sm:inline">Ihr Name</span>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Demo"
                maxLength={NAME_MAX}
                autoComplete="name"
                className="h-8 w-28 min-w-0 border-white/20 bg-white/10 text-chalk placeholder:text-chalk-muted/70 sm:w-40"
              />
            </label>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="focus-ring hidden shrink-0 rounded-sm text-sm text-chalk-muted underline-offset-4 hover:text-chalk hover:underline md:inline"
            >
              Code auf GitHub
            </a>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[84rem] flex-1 px-4 py-6 sm:py-8">
        <Outlet context={{ name } satisfies ShellContext} />
      </main>
      <Toaster position="top-center" />
    </div>
  )
}
