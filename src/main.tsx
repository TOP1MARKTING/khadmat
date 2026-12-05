import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { initFirebaseAnalytics, isFirebaseConfigured } from '@/lib/firebase'

if (isFirebaseConfigured()) {
  void initFirebaseAnalytics()
}

const el = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Reuse prerendered DOM when present (crawler-first HTML); otherwise client render.
if (el.hasChildNodes()) {
  hydrateRoot(el, app)
} else {
  createRoot(el).render(app)
}
