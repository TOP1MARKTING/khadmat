/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADMIN_PASSWORD?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string
  readonly VITE_FIREBASE_ADMIN_EMAIL?: string
  readonly VITE_REVALIDATE_SECRET?: string
  /** Fallback name for the server-side deploy hook. The browser does not call the hook. */
  readonly VITE_VERCEL_DEPLOY_HOOK?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
