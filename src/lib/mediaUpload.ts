import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage'
import { getFirebaseApp, isFirebaseConfigured } from '@/lib/firebase'

function extFromFile(file: File) {
  const fromName = file.name.split('.').pop()?.toLowerCase()
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName
  if (file.type.includes('png')) return 'png'
  if (file.type.includes('webp')) return 'webp'
  if (file.type.includes('gif')) return 'gif'
  return 'jpg'
}

/** Upload image to Firebase Storage and return a public HTTPS URL (not a data URL). */
export async function uploadCmsImage(
  file: File,
  folder: string,
): Promise<string> {
  if (!isFirebaseConfigured()) {
    throw new Error('رفع الصور يتطلب اتصال السحابة')
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('الملف يجب أن يكون صورة')
  }
  // Soft cap ~4MB to keep pages light
  if (file.size > 4.5 * 1024 * 1024) {
    throw new Error('حجم الصورة كبير — استخدم صورة أصغر من 4.5 ميجا')
  }

  const storage = getStorage(getFirebaseApp())
  const stamp = Date.now().toString(36)
  const cleanFolder = folder.replace(/[^a-zA-Z0-9/_-]+/g, '-').replace(/^\/+|\/+$/g, '')
  const path = `cms/${cleanFolder}/${stamp}-${Math.random().toString(36).slice(2, 8)}.${extFromFile(file)}`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file, {
    contentType: file.type || 'image/jpeg',
    cacheControl: 'public,max-age=31536000,immutable',
  })
  return getDownloadURL(storageRef)
}
