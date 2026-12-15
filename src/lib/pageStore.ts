import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore'
import { getDb, getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase'
import { isEmailAllowedAdmin } from '@/lib/adminAllowlist'
import { defaultPages, type CmsPage } from '@/lib/pageRecords'

const COL = 'pages'

function normalizePage(id: string, data: Record<string, unknown>, fallback?: CmsPage): CmsPage {
  const base = fallback || defaultPages().find((page) => page.id === id)
  if (!base) {
    throw new Error(`صفحة غير معروفة: ${id}`)
  }
  return {
    ...base,
    ...data,
    id,
    kind: base.kind,
    path: base.path,
    title: String(data.title || base.title),
    titleEn: String(data.titleEn || base.titleEn),
    metaTitle: String(data.metaTitle || base.metaTitle),
    metaTitleEn: String(data.metaTitleEn || base.metaTitleEn),
    metaDescription: String(data.metaDescription || base.metaDescription),
    metaDescriptionEn: String(data.metaDescriptionEn || base.metaDescriptionEn),
    body: String(data.body || base.body),
    image: String(data.image || base.image),
    status: data.status === 'draft' ? 'draft' : 'published',
    updatedAt: String(data.updatedAt || base.updatedAt),
    citySlug: String(data.citySlug || base.citySlug || '') || undefined,
    serviceSlug: String(data.serviceSlug || base.serviceSlug || '') || undefined,
  }
}

function requireAdmin() {
  const email = getFirebaseAuth().currentUser?.email
  if (!getFirebaseAuth().currentUser || !isEmailAllowedAdmin(email)) {
    throw new Error('يلزم دخول الأدمن لتعديل الصفحات')
  }
}

export async function fetchAdminPages(): Promise<CmsPage[]> {
  const defaults = defaultPages()
  if (!isFirebaseConfigured()) return defaults
  const snap = await getDocs(collection(getDb(), COL))
  const remote = new Map(
    snap.docs.map((item) => [item.id, item.data() as Record<string, unknown>]),
  )
  return defaults.map((page) => {
    const data = remote.get(page.id)
    return data ? normalizePage(page.id, data, page) : page
  })
}

export async function fetchAdminPage(id: string): Promise<CmsPage | null> {
  const fallback = defaultPages().find((page) => page.id === id)
  if (!fallback) return null
  if (!isFirebaseConfigured()) return fallback
  const snap = await getDoc(doc(getDb(), COL, id))
  if (!snap.exists()) return fallback
  return normalizePage(id, snap.data() as Record<string, unknown>, fallback)
}

export async function seedMissingPages(): Promise<number> {
  if (!isFirebaseConfigured()) return 0
  requireAdmin()
  const defaults = defaultPages()
  const snap = await getDocs(collection(getDb(), COL))
  const existing = new Set(snap.docs.map((item) => item.id))
  const missing = defaults.filter((page) => !existing.has(page.id))
  if (!missing.length) return 0
  const db = getDb()
  const CHUNK = 400
  for (let i = 0; i < missing.length; i += CHUNK) {
    const batch = writeBatch(db)
    for (const page of missing.slice(i, i + CHUNK)) {
      batch.set(doc(db, COL, page.id), {
        ...page,
        seededAt: serverTimestamp(),
      })
    }
    await batch.commit()
  }
  return missing.length
}

export async function saveAdminPage(page: CmsPage): Promise<CmsPage> {
  requireAdmin()
  const item: CmsPage = {
    ...page,
    status: page.status === 'draft' ? 'draft' : 'published',
    updatedAt: new Date().toISOString(),
  }
  await setDoc(doc(getDb(), COL, item.id), {
    ...item,
    syncedAt: serverTimestamp(),
  })
  const { noteAdminContentChange } = await import('@/lib/publishBuild')
  void noteAdminContentChange()
  return item
}
