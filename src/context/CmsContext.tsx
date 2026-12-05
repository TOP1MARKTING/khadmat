import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import {
  collection,
  onSnapshot,
  query,
  where,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore'
import {
  emptyArticle,
  emptyService,
  ensurePublicServices,
  getSeedCmsServices,
  loadCmsArticles,
  loadCmsServices,
  dedupeBySlug,
  saveCmsArticles,
  saveCmsServices,
  type CmsArticle,
  type CmsService,
} from '@/lib/cms'
import { getDb, getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase'
import { isEmailAllowedAdmin } from '@/lib/adminAllowlist'
import {
  COL,
  deleteArticleFromFirestore,
  deleteServiceFromFirestore,
  saveArticleToFirestore,
  saveServiceToFirestore,
} from '@/lib/firestoreData'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

type CmsContextValue = {
  services: CmsService[]
  articles: CmsArticle[]
  cmsReady: boolean
  cmsSource: 'local' | 'firebase' | 'hybrid'
  cmsError: string
  saveState: SaveState
  saveError: string
  isAdminSession: boolean
  refreshFromFirebase: () => Promise<void>
  upsertService: (service: CmsService) => Promise<void>
  deleteService: (id: string) => Promise<void>
  getServiceBySlug: (slug: string) => CmsService | undefined
  upsertArticle: (article: CmsArticle) => Promise<void>
  deleteArticle: (id: string) => Promise<void>
  getArticleBySlug: (slug: string) => CmsArticle | undefined
  getArticleById: (id: string) => CmsArticle | undefined
  createBlankService: () => CmsService
  createBlankArticle: () => CmsArticle
  publishedArticles: () => CmsArticle[]
  publishedServices: () => CmsService[]
}

const CmsContext = createContext<CmsContextValue | null>(null)

function mapServices(docs: QueryDocumentSnapshot[]): CmsService[] {
  return docs.map((d) => {
    const data = d.data() as CmsService
    return {
      ...data,
      id: data.id || d.id,
      // Only explicit draft stays draft — missing/legacy status must remain public.
      status: data.status === 'draft' ? 'draft' : 'published',
    }
  })
}

/** Cloud overlays seeds; seeds always remain the floor for public guides. */
function mergePublicServices(cloud: CmsService[]): CmsService[] {
  return ensurePublicServices([...getSeedCmsServices(), ...cloud, ...loadCmsServices()])
}

function mapArticles(docs: QueryDocumentSnapshot[]): CmsArticle[] {
  return docs.map((d) => {
    const data = d.data() as CmsArticle
    return { ...data, id: data.id || d.id }
  })
}

function publicOnlyArticles(list: CmsArticle[]) {
  return dedupeBySlug(list.filter((a) => a.status === 'published' && a.slug))
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<CmsService[]>(() => ensurePublicServices(loadCmsServices()))
  const [articles, setArticles] = useState<CmsArticle[]>(() =>
    publicOnlyArticles(loadCmsArticles()),
  )
  // Local seeds are already in state — stay ready so the UI never blocks on Firebase.
  const [servicesReady, setServicesReady] = useState(true)
  const [articlesReady, setArticlesReady] = useState(true)
  const cmsReady = servicesReady && articlesReady
  const [cmsSource, setCmsSource] = useState<'local' | 'firebase' | 'hybrid'>('local')
  const [cmsError, setCmsError] = useState('')
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState('')
  const [isAdminSession, setIsAdminSession] = useState(false)
  const unsubs = useRef<Unsubscribe[]>([])

  const clearListeners = () => {
    for (const u of unsubs.current) u()
    unsubs.current = []
  }

  const attachListeners = useCallback((admin: boolean) => {
    if (!isFirebaseConfigured()) {
      setServicesReady(true)
      setArticlesReady(true)
      setCmsSource('local')
      return
    }
    clearListeners()
    setIsAdminSession(admin)
    // Do not flip ready→false here: that froze the UI on "جارٍ التحميل" until Firestore answered.
    const db = getDb()

    const servicesRef = admin
      ? collection(db, COL.services)
      : query(collection(db, COL.services), where('status', '==', 'published'))

    const articlesRef = admin
      ? collection(db, COL.articles)
      : query(collection(db, COL.articles), where('status', '==', 'published'))

    unsubs.current.push(
      onSnapshot(
        servicesRef,
        (snap) => {
          const list = mapServices(snap.docs)
          if (!admin) {
            const next = mergePublicServices(list)
            setServices(next)
            saveCmsServices(next)
            setCmsSource(list.length ? 'hybrid' : 'local')
          } else if (list.length === 0) {
            // Do not wipe local cache with an empty admin snapshot
            setServices(ensurePublicServices(loadCmsServices()))
            setCmsSource('local')
          } else {
            // Keep admin drafts in memory, but never drop the public seed floor.
            setServices(ensurePublicServices(list))
            saveCmsServices(ensurePublicServices(list))
            setCmsSource('firebase')
          }
          setCmsError('')
          setServicesReady(true)
        },
        (err) => {
          console.error(err)
          setCmsError(err.message)
          setServices(ensurePublicServices(loadCmsServices()))
          setCmsSource('local')
          setServicesReady(true)
        },
      ),
    )

    unsubs.current.push(
      onSnapshot(
        articlesRef,
        (snap) => {
          const list = mapArticles(snap.docs)
          if (list.length === 0 && !admin) {
            setArticles(publicOnlyArticles(loadCmsArticles()))
          } else {
            const next = admin ? list : publicOnlyArticles(list)
            setArticles(next)
            if (next.length) saveCmsArticles(next)
            setCmsSource('firebase')
          }
          setCmsError('')
          setArticlesReady(true)
        },
        (err) => {
          console.error(err)
          setCmsError(err.message)
          setArticles(publicOnlyArticles(loadCmsArticles()))
          setCmsSource('local')
          setArticlesReady(true)
        },
      ),
    )
  }, [])

  const refreshFromFirebase = useCallback(async () => {
    const admin = isEmailAllowedAdmin(getFirebaseAuth().currentUser?.email)
    attachListeners(admin)
  }, [attachListeners])

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setServicesReady(true)
      setArticlesReady(true)
      return
    }
    const unsubAuth = onAuthStateChanged(getFirebaseAuth(), (user) => {
      attachListeners(isEmailAllowedAdmin(user?.email))
    })
    return () => {
      unsubAuth()
      clearListeners()
    }
  }, [attachListeners])

  const requireAdminCloud = () => {
    const email = getFirebaseAuth().currentUser?.email
    return Boolean(
      isFirebaseConfigured() &&
        getFirebaseAuth().currentUser &&
        isEmailAllowedAdmin(email),
    )
  }

  const upsertService = useCallback(async (service: CmsService) => {
    const item = {
      ...service,
      status: service.status === 'draft' ? ('draft' as const) : ('published' as const),
      updatedAt: new Date().toISOString(),
    }
    setServices((prev) => {
      const next = [...prev]
      const idx = next.findIndex((s) => s.id === item.id)
      if (idx >= 0) next[idx] = item
      else next.unshift(item)
      saveCmsServices(next)
      return next
    })
    if (!requireAdminCloud()) {
      setSaveState('error')
      setSaveError('يلزم دخول الأدمن لحفظ التعديل في السحابة')
      return
    }
    setSaveState('saving')
    setSaveError('')
    try {
      await saveServiceToFirestore(item)
      setSaveState('saved')
      setCmsError('')
    } catch (err) {
      console.error(err)
      const msg =
        err instanceof Error ? `تعذر الحفظ في السحابة: ${err.message}` : 'تعذر الحفظ في السحابة'
      setSaveState('error')
      setSaveError(msg)
      setCmsError(msg)
    }
  }, [])

  const deleteService = useCallback(async (id: string) => {
    setServices((prev) => {
      const next = prev.filter((s) => s.id !== id)
      saveCmsServices(next)
      return next
    })
    if (!requireAdminCloud()) return
    try {
      await deleteServiceFromFirestore(id)
      setCmsError('')
    } catch (err) {
      console.error(err)
      setCmsError(
        err instanceof Error ? `تعذر الحذف من السحابة: ${err.message}` : 'تعذر الحذف من السحابة',
      )
    }
  }, [])

  const upsertArticle = useCallback(async (article: CmsArticle) => {
    const item = { ...article, updatedAt: new Date().toISOString() }
    setArticles((prev) => {
      const next = [...prev]
      const idx = next.findIndex((a) => a.id === item.id)
      if (idx >= 0) next[idx] = item
      else next.unshift(item)
      saveCmsArticles(next)
      return next
    })
    if (!requireAdminCloud()) {
      setSaveState('error')
      setSaveError('يلزم دخول الأدمن لحفظ التعديل في السحابة')
      return
    }
    setSaveState('saving')
    setSaveError('')
    try {
      await saveArticleToFirestore(item)
      setSaveState('saved')
      setCmsError('')
      // Rebuild site so the new article is prerendered into /blog/{slug} HTML + sitemap.
      if (item.status === 'published' && item.slug) {
        const deployHook = import.meta.env.VITE_VERCEL_DEPLOY_HOOK
        if (deployHook) {
          void fetch(deployHook, { method: 'POST', cache: 'no-store' }).catch(
            () => {},
          )
        }
        const secret =
          import.meta.env.VITE_REVALIDATE_SECRET || 'saedni-revalidate'
        void fetch(
          `/api/revalidate?secret=${encodeURIComponent(secret)}&slug=${encodeURIComponent(item.slug)}`,
          { cache: 'no-store' },
        ).catch(() => {})
      }
    } catch (err) {
      console.error(err)
      const msg =
        err instanceof Error ? `تعذر الحفظ في السحابة: ${err.message}` : 'تعذر الحفظ في السحابة'
      setSaveState('error')
      setSaveError(msg)
      setCmsError(msg)
    }
  }, [])

  const deleteArticle = useCallback(async (id: string) => {
    setArticles((prev) => {
      const next = prev.filter((a) => a.id !== id)
      saveCmsArticles(next)
      return next
    })
    if (!requireAdminCloud()) return
    try {
      await deleteArticleFromFirestore(id)
      setCmsError('')
    } catch (err) {
      console.error(err)
      setCmsError(
        err instanceof Error ? `تعذر الحذف من السحابة: ${err.message}` : 'تعذر الحذف من السحابة',
      )
    }
  }, [])

  const value = useMemo<CmsContextValue>(
    () => ({
      services,
      articles,
      cmsReady,
      cmsSource,
      cmsError,
      saveState,
      saveError,
      isAdminSession,
      refreshFromFirebase,
      upsertService,
      deleteService,
      getServiceBySlug: (slug) => {
        const matches = services.filter((s) => s.slug === slug)
        const published = matches.find((s) => s.status !== 'draft')
        if (published) return published
        const seed = getSeedCmsServices().find((s) => s.slug === slug)
        if (seed) return seed
        return matches[0]
      },
      upsertArticle,
      deleteArticle,
      getArticleBySlug: (slug) => articles.find((a) => a.slug === slug),
      getArticleById: (id) => articles.find((a) => a.id === id),
      createBlankService: () => emptyService(),
      createBlankArticle: () => emptyArticle(),
      publishedArticles: () =>
        publicOnlyArticles(articles).sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1
          return b.publishedAt.localeCompare(a.publishedAt)
        }),
      // Always floor on code seeds so public pages never go empty from CMS/admin cache.
      publishedServices: () => ensurePublicServices(services),
    }),
    [
      services,
      articles,
      cmsReady,
      cmsSource,
      cmsError,
      saveState,
      saveError,
      isAdminSession,
      refreshFromFirebase,
      upsertService,
      deleteService,
      upsertArticle,
      deleteArticle,
    ],
  )

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>
}

export function useCms() {
  const ctx = useContext(CmsContext)
  if (!ctx) throw new Error('useCms must be used within CmsProvider')
  return ctx
}
