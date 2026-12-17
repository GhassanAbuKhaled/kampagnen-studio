import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** A new page starts at the top (a changed query string does not count as a new page). */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
