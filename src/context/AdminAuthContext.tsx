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
import { isEmailAllowedAdmin } from '@/lib/adminAllowlist'
import { isAdminPath, isFirebaseConfigured } from '@/lib/firebaseConfig'

type LoginResult = { ok: true } | { ok: false; message: string }

type AdminUser = { email: string | null }

type AdminAuthContextValue = {
  isAuthenticated: boolean
  authReady: boolean
  userEmail: string | null
  login: (email: string, password: string) => Promise<LoginResult>
  logout: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : ''
  switch (code) {
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'البريد أو كلمة المرور غير صحيحة'
    case 'auth/too-many-requests':
      return 'محاولات كثيرة. حاول بعد قليل'
    case 'auth/network-request-failed':
      return 'مشكلة في الاتصال. تحقق من الإنترنت'
    default:
      if (err instanceof Error) return err.message || 'تعذر تسجيل الدخول'
      return 'تعذر تسجيل الدخول'
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const onAdmin = isAdminPath(pathname)
  const [user, setUser] = useState<AdminUser | null>(null)
  const [authReady, setAuthReady] = useState(!onAdmin || !isFirebaseConfigured())

  useEffect(() => {
    if (!onAdmin || !isFirebaseConfigured()) {
      setUser(null)
      setAuthReady(true)
      return
    }

    let cancelled = false
    let unsub: (() => void) | undefined

    void (async () => {
      const [{ getFirebaseAuth }, { onAuthStateChanged, signOut }] = await Promise.all([
        import('@/lib/firebase'),
        import('firebase/auth'),
      ])
      if (cancelled) return
      const auth = getFirebaseAuth()
      unsub = onAuthStateChanged(auth, async (next) => {
        if (cancelled) return
        if (next && !isEmailAllowedAdmin(next.email)) {
          try {
            await signOut(auth)
          } catch {
            /* ignore */
          }
          setUser(null)
          setAuthReady(true)
          return
        }
        setUser(next ? { email: next.email } : null)
        setAuthReady(true)
      })
    })()

    return () => {
      cancelled = true
      unsub?.()
    }
  }, [onAdmin])

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()
    if (!trimmedEmail || !trimmedPassword) {
      return { ok: false, message: 'أدخل البريد الإلكتروني وكلمة المرور' }
    }
    if (!isEmailAllowedAdmin(trimmedEmail)) {
      return { ok: false, message: 'هذا الحساب غير مصرح له بدخول لوحة التحكم' }
    }
    if (!isFirebaseConfigured()) {
      return {
        ok: false,
        message: 'تعذر تهيئة نظام الدخول. حدّث الصفحة أو راجع إعدادات المشروع.',
      }
    }
    try {
      const [{ getFirebaseAuth }, { signInWithEmailAndPassword, signOut }] = await Promise.all([
        import('@/lib/firebase'),
        import('firebase/auth'),
      ])
      const cred = await signInWithEmailAndPassword(
        getFirebaseAuth(),
        trimmedEmail,
        trimmedPassword,
      )
      if (!isEmailAllowedAdmin(cred.user.email)) {
        await signOut(getFirebaseAuth())
        return { ok: false, message: 'هذا الحساب غير مصرح له بدخول لوحة التحكم' }
      }
      return { ok: true }
    } catch (err) {
      console.warn(err)
      return { ok: false, message: mapAuthError(err) }
    }
  }, [])

  const logout = useCallback(async () => {
    if (!isFirebaseConfigured()) {
      setUser(null)
      return
    }
    try {
      const [{ getFirebaseAuth }, { signOut }] = await Promise.all([
        import('@/lib/firebase'),
        import('firebase/auth'),
      ])
      await signOut(getFirebaseAuth())
    } catch {
      /* ignore */
    }
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(user),
      authReady,
      userEmail: user?.email ?? null,
      login,
      logout,
    }),
    [user, authReady, login, logout],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}
