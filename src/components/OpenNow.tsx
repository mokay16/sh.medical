'use client'

import { useEffect, useState } from 'react'
import { officeStatus } from '@/lib/hours'

/** "Open now · until 5pm" or "Closed · opens 8am Monday", in Pacific time, kept current each minute. */
export function OpenNow({ className = '' }: { className?: string }) {
  const [status, setStatus] = useState<ReturnType<typeof officeStatus> | null>(null)
  useEffect(() => {
    const update = () => setStatus(officeStatus())
    update()
    const t = setInterval(update, 60_000)
    return () => clearInterval(t)
  }, [])
  // Shown only in the browser, so the time is the visitor's real "now", never the build's
  if (!status) return null
  return (
    <span className={`open-now${status.open ? ' is-open' : ''} ${className}`} role="status">
      <span className="open-now-dot" aria-hidden="true" />
      {status.text}
    </span>
  )
}
