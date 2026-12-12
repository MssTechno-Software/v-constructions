import { useEffect, useState } from 'react'

/** Seconds elapsed since `since` (ms timestamp), ticking every second while `active`. */
export function useElapsed(since, active, until = null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  if (!since) return 0
  const end = active ? now : until ?? now
  return Math.max(0, Math.floor((end - since) / 1000))
}
