import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { sendPageView } from '@/lib/analytics'

/** Loads GA4 after idle so the measurement script does not compete with LCP. */
export function AnalyticsTracker() {
  const location = useLocation()

  useEffect(() => {
    sendPageView(`${location.pathname}${location.search}`)
  }, [location.pathname, location.search])

  return null
}
