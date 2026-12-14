import { firebaseConfig } from '@/lib/firebaseConfig'

const MEASUREMENT_ID = firebaseConfig.measurementId || 'G-QGJ8E14T81'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

let scheduled = false
let loaded = false
const pending: string[] = []

function injectGtag() {
  if (loaded || typeof document === 'undefined') return
  loaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false })

  const script = document.createElement('script')
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  script.async = true
  script.onload = () => {
    for (const path of pending.splice(0)) sendPageView(path)
  }
  document.head.appendChild(script)
}

function scheduleLoad() {
  if (scheduled || typeof window === 'undefined') return
  scheduled = true
  const start = () => injectGtag()
  const afterPaint = () => {
    // Keep gtag off the critical path: wait until after load + a delay past typical LCP.
    globalThis.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(start, { timeout: 2000 })
      } else {
        start()
      }
    }, 3500)
  }
  if (document.readyState === 'complete') afterPaint()
  else window.addEventListener('load', afterPaint, { once: true })
}

export function sendPageView(path: string) {
  scheduleLoad()
  if (!loaded || typeof window.gtag !== 'function') {
    pending.push(path)
    return
  }
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
    send_to: MEASUREMENT_ID,
  })
}
