// Formatting helpers shared across pages.

function toDate(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value) {
  const d = toDate(value)
  return d ? d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'
}

export function formatTime(value) {
  const d = toDate(value)
  return d ? d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : ''
}

export function formatDateTime(value) {
  const d = toDate(value)
  return d ? `${formatDate(d)}, ${formatTime(d)}` : '—'
}

export function timeAgo(value) {
  const d = toDate(value)
  if (!d) return ''
  const secs = Math.round((Date.now() - d.getTime()) / 1000)
  if (secs < 60) return 'just now'
  const units = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, size] of units) {
    const n = Math.floor(secs / size)
    if (n >= 1) return `${n} ${unit}${n > 1 ? 's' : ''} ago`
  }
  return ''
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let v = bytes / 1024
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i += 1
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`
}

/** Seconds → m:ss (or h:mm:ss). */
export function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.floor(seconds % 60)
  const m = Math.floor((seconds / 60) % 60)
  const h = Math.floor(seconds / 3600)
  const pad = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

/** "report_20261211_130501.json" → "RPT-20261211-130501" */
export function reportNumber(filename = '') {
  const base = filename.replace(/\.json$/i, '')
  const demo = base.startsWith('demo_')
  const core = base.replace(/^(demo_)?report_/, '').replace(/_/g, '-')
  return `${demo ? 'DEMO' : 'RPT'}-${core}`
}

/** Uploaded videos are stored as "<YYYYmmdd_HHMMSS>_<original name>"; show the original name. */
export function originalVideoName(name = '') {
  return name.replace(/^\d{8}_\d{6}_/, '') || name
}

/** The summariser stores ["NA"] when there are no issues; treat that as empty. */
export function cleanList(list) {
  return Array.isArray(list) ? list.filter((v) => v && String(v).trim() && v !== 'NA') : []
}

export function fileExtension(name = '') {
  const i = name.lastIndexOf('.')
  return i >= 0 ? name.slice(i + 1).toLowerCase() : ''
}

export function plural(n, word, pluralWord = `${word}s`) {
  return `${n} ${n === 1 ? word : pluralWord}`
}
