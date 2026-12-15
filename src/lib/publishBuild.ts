const DEBOUNCE_MS = 60_000
const EDIT_KEY = 'saedni_publish_last_edit'

export type PublishBuildStatus = {
  state: 'idle' | 'waiting' | 'building' | 'live' | 'failed'
  message: string
  lastEditAt?: string
  lastHookAt?: string
  checkedAt?: string
}

type Listener = (status: PublishBuildStatus) => void

const listeners = new Set<Listener>()
let timer: number | undefined
let lastStatus: PublishBuildStatus = {
  state: 'idle',
  message: '',
}

function readLastEdit(): number {
  const raw = localStorage.getItem(EDIT_KEY)
  const value = raw ? Date.parse(raw) : 0
  return Number.isFinite(value) ? value : 0
}

function emit(status: PublishBuildStatus) {
  lastStatus = status
  for (const listener of listeners) listener(status)
}

export function subscribePublishBuild(listener: Listener) {
  listeners.add(listener)
  listener(lastStatus)
  return () => {
    listeners.delete(listener)
  }
}

async function adminToken() {
  const { getFirebaseAuth } = await import('@/lib/firebase')
  const user = getFirebaseAuth().currentUser
  if (!user) throw new Error('يلزم دخول الأدمن لنشر الموقع')
  return user.getIdToken()
}

async function postJson(path: string, body?: unknown) {
  const token = await adminToken()
    const res = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: {
      authorization: `Bearer ${token}`,
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  const text = await res.text()
  let data: Record<string, unknown> = {}
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {}
  } catch {
    throw new Error('استجابة حالة البناء غير صالحة')
  }
  return { res, data }
}

export async function refreshPublishStatus() {
  try {
    const { res, data } = await postJson('/api/publish-status')
    const status: PublishBuildStatus = {
      state: (data.state as PublishBuildStatus['state']) || (res.ok ? 'idle' : 'failed'),
      message: String(
        data.message ||
          data.error ||
          (res.ok ? '' : 'تعذر قراءة حالة البناء'),
      ),
      lastEditAt: typeof data.lastEditAt === 'string' ? data.lastEditAt : undefined,
      lastHookAt: typeof data.lastHookAt === 'string' ? data.lastHookAt : undefined,
      checkedAt: new Date().toISOString(),
    }
    emit(status)
    if (status.state === 'waiting' || status.state === 'building') {
      const waitMs =
        typeof data.waitMs === 'number' && data.waitMs > 0
          ? data.waitMs
          : status.state === 'building'
            ? 8000
            : DEBOUNCE_MS
      scheduleFlush(waitMs)
    }
    return status
  } catch (err) {
    const status: PublishBuildStatus = {
      state: 'failed',
      message: err instanceof Error ? err.message : 'تعذر قراءة حالة البناء',
      checkedAt: new Date().toISOString(),
    }
    emit(status)
    return status
  }
}

async function flushPublish() {
  const lastEdit = readLastEdit()
  if (!lastEdit) return
  const waitMs = DEBOUNCE_MS - (Date.now() - lastEdit)
  if (waitMs > 0) {
    scheduleFlush(waitMs)
    return
  }
  emit({
    state: 'building',
    message: 'جاري طلب إعادة بناء الموقع…',
    lastEditAt: new Date(lastEdit).toISOString(),
  })
  try {
    const { res, data } = await postJson('/api/publish', {
      lastEditAt: new Date(lastEdit).toISOString(),
    })
    if (data.state === 'building' || data.queued === true) {
      emit({
        state: 'building',
        message: String(
          data.message ||
            'التعديل محفوظ. بعد انتهاء البناء الحالي هيبدأ بناء يشمل آخر حفظ.',
        ),
        lastEditAt: new Date(lastEdit).toISOString(),
      })
      scheduleFlush(typeof data.waitMs === 'number' && data.waitMs > 0 ? data.waitMs : 8000)
      return
    }
    if (typeof data.waitMs === 'number' && data.waitMs > 0) {
      emit({
        state: 'waiting',
        message: 'تجميع التعديلات ثم إعادة بناء واحدة.',
        lastEditAt: new Date(lastEdit).toISOString(),
      })
      scheduleFlush(data.waitMs)
      return
    }
    if (!res.ok || data.ok === false) {
      emit({
        state: 'failed',
        message: String(data.error || data.message || 'فشل طلب إعادة البناء'),
        lastEditAt: new Date(lastEdit).toISOString(),
      })
      return
    }
    await refreshPublishStatus()
  } catch (err) {
    emit({
      state: 'failed',
      message: err instanceof Error ? err.message : 'فشل طلب إعادة البناء',
    })
  }
}

function scheduleFlush(delay = DEBOUNCE_MS) {
  if (timer) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    timer = undefined
    void flushPublish()
  }, delay)
}

/** Record an admin edit and schedule one deploy after 60 quiet seconds. */
export async function noteAdminContentChange() {
  const lastEditAt = new Date().toISOString()
  localStorage.setItem(EDIT_KEY, lastEditAt)
  emit({
    state: 'waiting',
    message: 'تم الحفظ. سيبدأ بناء واحد بعد دقيقة إذا توقفت التعديلات.',
    lastEditAt,
  })
  try {
    await postJson('/api/publish', { lastEditAt, scheduleOnly: true })
  } catch {
    /* status banner reports the later flush failure */
  }
  scheduleFlush()
}

export async function resumePendingPublish() {
  const lastEdit = readLastEdit()
  if (!lastEdit) {
    await refreshPublishStatus()
    return
  }
  const waitMs = DEBOUNCE_MS - (Date.now() - lastEdit)
  if (waitMs > 0) {
    emit({
      state: 'waiting',
      message: 'تجميع التعديلات ثم إعادة بناء واحدة.',
      lastEditAt: new Date(lastEdit).toISOString(),
    })
    scheduleFlush(waitMs)
    return
  }
  await flushPublish()
}
