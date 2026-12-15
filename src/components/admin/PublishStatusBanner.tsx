import { useEffect, useState } from 'react'
import {
  refreshPublishStatus,
  resumePendingPublish,
  subscribePublishBuild,
  type PublishBuildStatus,
} from '@/lib/publishBuild'
import { cn } from '@/lib/cn'

export function PublishStatusBanner() {
  const [status, setStatus] = useState<PublishBuildStatus>({ state: 'idle', message: '' })

  useEffect(() => {
    const stop = subscribePublishBuild(setStatus)
    void resumePendingPublish()
    const id = window.setInterval(() => {
      void refreshPublishStatus()
      void resumePendingPublish()
    }, 8000)
    return () => {
      stop()
      window.clearInterval(id)
    }
  }, [])

  if (!status.message || status.state === 'idle') return null

  return (
    <p
      className={cn(
        'mb-5 rounded-xl border px-4 py-3 text-sm font-bold',
        status.state === 'failed'
          ? 'border-red-200 bg-red-50 text-red-700'
          : status.state === 'live'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-line bg-cream text-ink',
      )}
      role={status.state === 'failed' ? 'alert' : 'status'}
    >
      {status.message}
    </p>
  )
}
