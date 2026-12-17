import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppShell } from '@/components/app-shell'
import { OnboardingPage } from '@/pages/onboarding-page'

// The campaign pages are loaded when they are opened: the first visit starts on "Onboarding".
const CampaignPage = lazy(() => import('@/pages/campaign-page').then((module) => ({ default: module.CampaignPage })))
const CreativeRenderPage = lazy(() =>
  import('@/pages/creative-render-page').then((module) => ({ default: module.CreativeRenderPage })),
)

/**
 * HashRouter: GitHub Pages serves static files only, so the route lives after
 * the "#" and every deep link works without server configuration.
 */
export default function App() {
  return (
    <HashRouter>
      <Suspense>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/onboarding" replace />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            {/* Steps 4 and 5: landing page, creatives, approval. Without an id: the newest campaign. */}
            <Route path="kampagne" element={<CampaignPage />} />
            <Route path="kampagne/:id" element={<CampaignPage />} />
          </Route>
          {/* One ad creative at its real size, for the PNG export. No page chrome. */}
          <Route path="creative/:angle/:format" element={<CreativeRenderPage />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}
