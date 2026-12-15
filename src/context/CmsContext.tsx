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
import { useLocation } from 'react-router-dom'
import {
  emptyArticle,
  emptyService,
  ensurePublicServices,
  getSeedCmsServices,
  loadFullSeedCmsServices,
  loadBuildArticlesLite,
  loadBuildArticlesSnapshot,
  loadCmsArticles,
  dedupeBySlug,
  normalizeService,
  saveCmsArticles,
  saveCmsServices,
  type CmsArticle,
  type CmsService,
} from '@/lib/cms'
import { isEmailAllowedAdmin } from '@/lib/adminAllowlist'
import { isAdminPath, isFirebaseConfigured } from '@/lib/firebaseConfig'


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

type QueryDoc = { id: string; data: () => Record<string, unknown> }

function mapServices(docs: QueryDoc[]): CmsService[] {
  return docs.map((d) => {
    const data = d.data() as unknown as CmsService
    return normalizeService({
      ...data,
      id: data.id || d.id,
      // Only explicit draft stays draft — missing/legacy status must remain public.
      status: data.status === 'draft' ? 'draft' : 'published',
    })
  })
}

/** Public catalog is the published admin snapshot, not the repo seed copy. */
function mergePublicServices(cloud: CmsService[]): CmsService[] {
  return ensurePublicServices(cloud.length ? cloud : getSeedCmsServices())
}

function mapArticles(docs: QueryDoc[]): CmsArticle[] {
  return docs.map((d) => {
    const data = d.data() as unknown as CmsArticle
    return { ...data, id: data.id || d.id }
  })
}

function publicOnlyArticles(list: CmsArticle[]) {
  return dedupeBySlug(list.filter((a) => a.status === 'published' && a.slug))
}

function toQueryDocs(docs: Array<{ id: string; data: () => Record<string, unknown> }>): QueryDoc[] {
  return docs.map((d) => ({ id: d.id, data: () => d.data() as Record<string, unknown> }))
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const onAdmin = isAdminPath(pathname)
  const [services, setServices] = useState<CmsService[]>(() => getSeedCmsServices())
  const [articles, setArticles] = useState<CmsArticle[]>(() => [])
  // Local seeds are already in state — stay ready so the UI never blocks on Firebase.
  const [servicesReady, setServicesReady] = useState(true)
  const [articlesReady, setArticlesReady] = useState(true)
  const cmsReady = servicesReady && articlesReady
  const [cmsSource, setCmsSource] = useState<'local' | 'firebase' | 'hybrid'>('local')
  const [cmsError, setCmsError] = useState('')
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState('')
  const [isAdminSession, setIsAdminSession] = useState(false)
  const unsubs = useRef<Array<() => void>>([])

  const clearListeners = () => {
    for (const u of unsubs.current) u()
    unsubs.current = []
  }

  const attachListeners = useCallback(async (admin: boolean) => {
    if (!isFirebaseConfigured()) {
      setServicesReady(true)
      setArticlesReady(true)
      setCmsSource('local')
      return
    }

    const [
      { getDb },
      { collection, onSnapshot, query, where },
      { COL },
    ] = await Promise.all([
      import('@/lib/firebase'),
      import('firebase/firestore'),
      import('@/lib/firestoreData'),
    ])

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
          const list = mapServices(toQueryDocs(snap.docs))
          if (!admin) {
            const next = mergePublicServices(list)
            setServices(next)
            saveCmsServices(next)
            setCmsSource(list.length ? 'hybrid' : 'local')
          } else if (list.length === 0) {
            // Do not wipe the editor catalog on an empty/late snapshot — keep seed/full bodies.
            setCmsSource('firebase')
          } else {
            setServices(list)
            saveCmsServices(list)
            setCmsSource('firebase')
          }
          setCmsError('')
          setServicesReady(true)
        },
        (err) => {
          console.error(err)
          setCmsError(err.message)
          setServices(getSeedCmsServices())
          setCmsSource('local')
          setServicesReady(true)
        },
      ),
    )

    unsubs.current.push(
      onSnapshot(
        articlesRef,
        (snap) => {
          const list = mapArticles(toQueryDocs(snap.docs))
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
    if (!isFirebaseConfigured() || !onAdmin) return
    const { getFirebaseAuth } = await import('@/lib/firebase')
    const admin = isEmailAllowedAdmin(getFirebaseAuth().currentUser?.email)
    await attachListeners(admin)
  }, [attachListeners, onAdmin])

  useEffect(() => {
    // Public pages: local seeds + build snapshot — never download the Firebase SDK.
    if (!onAdmin) {
      clearListeners()
      setIsAdminSession(false)
      setCmsSource('local')
      setServices(getSeedCmsServices())
      setServicesReady(true)

      const needsFullServiceSeeds =
        pathname.startsWith('/services') ||
        pathname.startsWith('/sa/') ||
        pathname.startsWith('/locations') ||
        pathname.startsWith('/rent-a-page') ||
        pathname.startsWith('/assets')
      let cancelled = false
      if (needsFullServiceSeeds) {
        void (async () => {
          try {
            const full = await loadFullSeedCmsServices()
            if (cancelled) return
            setServices(ensurePublicServices(full))
          } catch (err) {
            console.warn(err)
          }
        })()
      }

      // Full article HTML only on article detail / admin; shells use lite cards.
      const needsFullArticles =
        /^\/blog\/.+/.test(pathname) || pathname.startsWith('/admin')
      setArticlesReady(false)
      void (async () => {
        const [snapshot, local] = await Promise.all([
          needsFullArticles
            ? loadBuildArticlesSnapshot()
            : loadBuildArticlesLite(),
          Promise.resolve(publicOnlyArticles(loadCmsArticles())),
        ])
        if (cancelled) return
        const merged = publicOnlyArticles(snapshot.length ? snapshot : local)
        setArticles(merged)
        if (merged.length) saveCmsArticles(merged)
        setCmsSource('local')
        setArticlesReady(true)
      })()

      return () => {
        cancelled = true
      }
    }

    // Admin editor needs full bodies (not services-lite) before/while Firestore loads.
    let cancelled = false
    void (async () => {
      try {
        const full = await loadFullSeedCmsServices()
        if (cancelled || !full.length) return
        setServices((prev) => {
          // Prefer cloud rows already in state; fill empty long-copy from build snapshot.
          const byId = new Map(full.map((s) => [s.id, s]))
          if (!prev.length) return full
          return prev.map((s) => {
            const snap = byId.get(s.id)
            if (!snap) return s
            const lacksCopy =
              !String(s.bodyAr || '').trim() &&
              !(s.benefitsAr || []).length &&
              !(s.stepsAr || []).length
            return lacksCopy ? normalizeService({ ...s, ...snap, id: s.id }) : s
          })
        })
      } catch (err) {
        console.warn(err)
      }
    })()

    if (!isFirebaseConfigured()) {
      setServicesReady(true)
      setArticlesReady(true)
      return () => {
        cancelled = true
      }
    }

    let unsubAuth: (() => void) | undefined

    void (async () => {
      const [{ getFirebaseAuth }, { onAuthStateChanged }] = await Promise.all([
        import('@/lib/firebase'),
        import('firebase/auth'),
      ])
      if (cancelled) return
      unsubAuth = onAuthStateChanged(getFirebaseAuth(), (user) => {
        void attachListeners(isEmailAllowedAdmin(user?.email))
      })
    })()

    return () => {
      cancelled = true
      unsubAuth?.()
      clearListeners()
    }
  }, [attachListeners, onAdmin, pathname])

  const requireAdminCloud = async () => {
    if (!isFirebaseConfigured()) return false
    const { getFirebaseAuth } = await import('@/lib/firebase')
    const email = getFirebaseAuth().currentUser?.email
    return Boolean(getFirebaseAuth().currentUser && isEmailAllowedAdmin(email))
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
    if (!(await requireAdminCloud())) {
      setSaveState('error')
      setSaveError('يلزم دخول الأدمن لحفظ التعديل في السحابة')
      return
    }
    setSaveState('saving')
    setSaveError('')
    try {
      const { saveServiceToFirestore } = await import('@/lib/firestoreData')
      await saveServiceToFirestore(item)
      setSaveState('saved')
      setCmsError('')
      const { noteAdminContentChange } = await import('@/lib/publishBuild')
      void noteAdminContentChange()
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
    if (!(await requireAdminCloud())) return
    try {
      const { deleteServiceFromFirestore } = await import('@/lib/firestoreData')
      await deleteServiceFromFirestore(id)
      setCmsError('')
      const { noteAdminContentChange } = await import('@/lib/publishBuild')
      void noteAdminContentChange()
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
    if (!(await requireAdminCloud())) {
      setSaveState('error')
      setSaveError('يلزم دخول الأدمن لحفظ التعديل في السحابة')
      return
    }
    setSaveState('saving')
    setSaveError('')
    try {
      const { saveArticleToFirestore } = await import('@/lib/firestoreData')
      await saveArticleToFirestore(item)
      setSaveState('saved')
      setCmsError('')
      const { noteAdminContentChange } = await import('@/lib/publishBuild')
      void noteAdminContentChange()
      if (item.slug) {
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
    if (!(await requireAdminCloud())) return
    try {
      const { deleteArticleFromFirestore } = await import('@/lib/firestoreData')
      await deleteArticleFromFirestore(id)
      setCmsError('')
      const { noteAdminContentChange } = await import('@/lib/publishBuild')
      void noteAdminContentChange()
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
