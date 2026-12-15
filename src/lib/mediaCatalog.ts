import { useCallback, useEffect, useState } from 'react'
import type { MediaAsset, MediaGroupId } from '@/data/mediaLibrary'
import mediaFile from '@/data/generated/media.json'

const CHANGE_EVENT = 'saedni-media-catalog-change'

type GeneratedMediaFile = { media?: MediaAsset[] }

function snapshotMedia(): MediaAsset[] {
  const payload = mediaFile as GeneratedMediaFile
  return Array.isArray(payload.media) ? payload.media : []
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function getActiveMediaLibrary(): MediaAsset[] {
  return snapshotMedia()
}

export function getActiveMediaByGroup(group: MediaGroupId | 'all') {
  const list = getActiveMediaLibrary()
  if (group === 'all') return list
  return list.filter((item) => item.group === group)
}

async function writeMediaHidden(asset: MediaAsset, hidden: boolean) {
  const { getDb } = await import('@/lib/firebase')
  const { doc, setDoc } = await import('firebase/firestore')
  await setDoc(
    doc(getDb(), 'mediaLibrary', asset.id),
    { ...asset, hidden },
    { merge: true },
  )
  notify()
}

export async function removeMediaFromCatalog(asset: MediaAsset) {
  await writeMediaHidden(asset, true)
}

export async function restoreMediaToCatalog(asset: MediaAsset) {
  await writeMediaHidden(asset, false)
}

async function fetchAdminMedia(): Promise<MediaAsset[]> {
  const { isFirebaseConfigured } = await import('@/lib/firebaseConfig')
  if (!isFirebaseConfigured()) return snapshotMedia()
  const { getDb } = await import('@/lib/firebase')
  const { collection, getDocs } = await import('firebase/firestore')
  const snap = await getDocs(collection(getDb(), 'mediaLibrary'))
  if (snap.empty) {
    const { mediaLibrary } = await import('@/data/mediaLibrary')
    const { doc, writeBatch } = await import('firebase/firestore')
    const batch = writeBatch(getDb())
    for (const asset of mediaLibrary) {
      batch.set(doc(getDb(), 'mediaLibrary', asset.id), { ...asset, hidden: false })
    }
    await batch.commit()
    return mediaLibrary
  }
  return snap.docs
    .map((item) => {
      const data = item.data() as MediaAsset & { hidden?: boolean }
      return {
        id: data.id || item.id,
        src: data.src || '',
        group: data.group || 'services',
        groupAr: data.groupAr || '',
        groupEn: data.groupEn || '',
        labelAr: data.labelAr || item.id,
        labelEn: data.labelEn || data.labelAr || item.id,
        hidden: Boolean(data.hidden),
      }
    })
    .filter((item) => item.src && !item.hidden)
}

/** Live list for admin gallery / picker — reads the same store the build syncs. */
export function useMediaCatalog() {
  const [items, setItems] = useState<MediaAsset[]>(() => snapshotMedia())
  const [error, setError] = useState('')

  const refresh = useCallback(() => {
    void fetchAdminMedia()
      .then((list) => {
        setItems(list)
        setError('')
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'تعذر تحميل معرض الصور')
      })
  }, [])

  useEffect(() => {
    refresh()
    window.addEventListener(CHANGE_EVENT, refresh)
    return () => window.removeEventListener(CHANGE_EVENT, refresh)
  }, [refresh])

  const remove = useCallback(
    async (asset: MediaAsset) => {
      await removeMediaFromCatalog(asset)
      const { noteAdminContentChange } = await import('@/lib/publishBuild')
      void noteAdminContentChange()
      refresh()
    },
    [refresh],
  )

  return { items, remove, refresh, error }
}
