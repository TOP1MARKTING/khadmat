import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  normalizeSiteSettings,
  resetSiteSettings,
  saveSiteSettings,
  type SiteSettings,
} from '@/lib/siteSettings'
import { isEmailAllowedAdmin } from '@/lib/adminAllowlist'
import { isAdminPath, isFirebaseConfigured } from '@/lib/firebaseConfig'

type SiteSettingsContextValue = {
  settings: SiteSettings
  updateSettings: (next: Partial<SiteSettings>) => Promise<void>
  replaceSettings: (next: SiteSettings) => Promise<void>
  resetSettings: () => Promise<void>
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null)

function asSiteSettings(raw: Record<string, unknown> | undefined): SiteSettings | null {
  if (!raw) return null
  return normalizeSiteSettings({
    ...DEFAULT_SITE_SETTINGS,
    ...(raw as Partial<SiteSettings>),
  })
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const onAdmin = isAdminPath(pathname)
  const [settings, setSettings] = useState<SiteSettings>(() => loadSiteSettings())

  useEffect(() => {
    // Public pages stay on local defaults/cache — do not pull the Firebase chunk.
    if (!onAdmin || !isFirebaseConfigured()) return

    let cancelled = false
    let unsub: (() => void) | undefined

    void (async () => {
      const [{ getDb }, { doc, onSnapshot }, { COL }] = await Promise.all([
        import('@/lib/firebase'),
        import('firebase/firestore'),
        import('@/lib/firestoreData'),
      ])
      if (cancelled) return
      const ref = doc(getDb(), COL.settings, 'site')
      unsub = onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) return
          const remote = asSiteSettings(snap.data())
          if (!remote) return
          saveSiteSettings(remote)
          setSettings(remote)
        },
        (err) => {
          console.warn(err)
        },
      )
    })()

    return () => {
      cancelled = true
      unsub?.()
    }
  }, [onAdmin])

  const canWriteCloud = async () => {
    if (!isFirebaseConfigured()) return false
    const { getFirebaseAuth } = await import('@/lib/firebase')
    const email = getFirebaseAuth().currentUser?.email
    return Boolean(getFirebaseAuth().currentUser && isEmailAllowedAdmin(email))
  }

  const updateSettings = useCallback(async (next: Partial<SiteSettings>) => {
    const merged = { ...loadSiteSettings(), ...next }
    saveSiteSettings(merged)
    setSettings(merged)
    if (await canWriteCloud()) {
      try {
        const { saveSiteSettingsToFirestore } = await import('@/lib/firestoreData')
        await saveSiteSettingsToFirestore(merged)
      } catch (err) {
        console.error(err)
      }
    }
  }, [])

  const replaceSettings = useCallback(async (next: SiteSettings) => {
    saveSiteSettings(next)
    setSettings(next)
    if (await canWriteCloud()) {
      try {
        const { saveSiteSettingsToFirestore } = await import('@/lib/firestoreData')
        await saveSiteSettingsToFirestore(next)
      } catch (err) {
        console.error(err)
      }
    }
  }, [])

  const resetSettings = useCallback(async () => {
    const defaults = resetSiteSettings()
    setSettings(defaults)
    if (await canWriteCloud()) {
      try {
        const { saveSiteSettingsToFirestore } = await import('@/lib/firestoreData')
        await saveSiteSettingsToFirestore(defaults)
      } catch (err) {
        console.error(err)
      }
    }
  }, [])

  const value = useMemo(
    () => ({ settings, updateSettings, replaceSettings, resetSettings }),
    [settings, updateSettings, replaceSettings, resetSettings],
  )

  return (
    <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>
  )
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext)
  if (!ctx) throw new Error('useSiteSettings must be used within SiteSettingsProvider')
  return ctx
}

export { DEFAULT_SITE_SETTINGS }
