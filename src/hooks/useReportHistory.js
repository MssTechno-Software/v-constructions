import { useSyncExternalStore } from 'react'
import { getHistory, subscribe } from '../services/reportHistory'

// useSyncExternalStore needs a stable snapshot: re-parse only when the stored text changes.
let cachedRaw = null
let cachedList = []
function snapshot() {
  const raw = localStorage.getItem('vc.reports.v1')
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedList = getHistory()
  }
  return cachedList
}

/** Reports produced or opened in this browser, newest first. */
export function useReportHistory() {
  return useSyncExternalStore(subscribe, snapshot)
}
