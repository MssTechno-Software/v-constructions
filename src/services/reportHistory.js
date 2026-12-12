// The backend has no endpoint that lists stored reports, so the frontend keeps its own
// register of the reports it has produced or opened, in this browser's localStorage.
// Each entry is a summary derived from the report JSON; the JSON itself stays on the server.

import { cleanList } from '../utils/format'

const KEY = 'vc.reports.v1'
const LIMIT = 500
const listeners = new Set()

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function write(list) {
  const sorted = [...list].sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || ''))).slice(0, LIMIT)
  localStorage.setItem(KEY, JSON.stringify(sorted))
  listeners.forEach((fn) => fn())
}

export function getHistory() {
  return read()
}

export function subscribe(fn) {
  listeners.add(fn)
  const onStorage = (e) => e.key === KEY && fn()
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

/** Transcription failures are stored by the backend as "completed" reports; surface them. */
export function transcriptionFailed(report) {
  return Boolean(report?.transcription?.error)
}

export function summarize(filename, report) {
  return {
    id: filename,
    filename,
    timestamp: report.timestamp ?? null,
    video_filename: report.video_filename ?? null,
    processing_status: report.processing_status === 'completed' ? 'completed' : 'failed',
    transcription_failed: transcriptionFailed(report),
    counts: {
      tasks_completed: (report.tasks_completed ?? []).length,
      pending_tasks: cleanList(report.pending_tasks).length,
      issues: cleanList(report.delays).length,
      materials: cleanList(report.materials).length,
      next_steps: cleanList(report.next_steps).length,
      photos: (report.tasks_completed ?? []).filter((t) => t?.photo).length,
    },
    weather: report.weather ?? null,
  }
}

/** Add or refresh a report summary. */
export function recordReport(filename, report) {
  const entry = summarize(filename, report)
  write([entry, ...read().filter((r) => r.id !== entry.id)])
  return entry
}

/** A failed run: the backend does not return a report filename for these. */
export function recordFailedRun(videoName, message) {
  const entry = {
    id: `failed-${Date.now()}`,
    filename: null,
    timestamp: new Date().toISOString(),
    video_filename: videoName,
    processing_status: 'failed',
    error_message: message,
    counts: null,
  }
  write([entry, ...read()])
  return entry
}

export function removeEntry(id) {
  write(read().filter((r) => r.id !== id))
}
