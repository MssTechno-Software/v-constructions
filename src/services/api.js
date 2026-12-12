// Single point of contact between the UI and the backend API.
//
//   POST /upload                      multipart field "video"; processes the video inside the
//                                     request and answers { status, report_filename, ... }
//   GET  /download_report/<filename>  the stored report JSON
//   GET  /download_pdf/<filename>     the report as a PDF
//
// By default the paths are relative: the Vite dev/preview server forwards them to the
// backend (see vite.config.js), because the backend sends no CORS headers. Set
// VITE_API_BASE_URL to call the backend directly once it allows this site's origin.

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

const NETWORK_MESSAGE = 'Cannot reach the V Constructions server. Check your connection and try again.'

/** Client-side upload size limit shown and checked by the upload screen. */
export const MAX_UPLOAD_BYTES = 500 * 1024 * 1024
/** Video formats accepted by the upload screen. */
export const VIDEO_EXTENSIONS = ['mp4', 'avi', 'mov', 'mkv', 'wmv', 'flv', 'webm']

const REPORT_NAME = /^[A-Za-z0-9_-]+\.json$/

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export const isValidReportName = (name) => REPORT_NAME.test(name ?? '')

export const pdfUrl = (filename) => `${API_BASE}/download_pdf/${encodeURIComponent(filename)}`
export const jsonUrl = (filename) => `${API_BASE}/download_report/${encodeURIComponent(filename)}`

/** The backend answers errors as { error } or { message }. */
async function errorText(res) {
  const data = await res.json().catch(() => null)
  return data?.error || data?.message || null
}

/** Download a report's PDF with loading/error feedback. */
export async function downloadServerPdf(filename) {
  let res
  try {
    res = await fetch(pdfUrl(filename))
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0)
  }
  if (!res.ok) {
    const detail = res.status === 404 ? 'This report could not be found on the server.' : await errorText(res)
    throw new ApiError(detail || `The server could not generate the PDF (${res.status}).`, res.status)
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.replace(/\.json$/i, '.pdf')
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Load a stored report's JSON. */
export async function getReport(filename) {
  if (!isValidReportName(filename)) throw new ApiError('This is not a valid report file name.', 400)
  let res
  try {
    res = await fetch(jsonUrl(filename), { headers: { Accept: 'application/json' } })
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0)
  }
  if (!res.ok) {
    if (res.status === 404) throw new ApiError('This report could not be found on the server.', 404)
    throw new ApiError((await errorText(res)) || `The report could not be loaded (${res.status}).`, res.status)
  }
  const report = await res.json().catch(() => null)
  if (!report || typeof report !== 'object' || !('processing_status' in report || 'timestamp' in report)) {
    throw new ApiError('The server returned a file that is not a site report.', 422)
  }
  return report
}

const FAILED_MESSAGE = 'The video could not be processed. Check that it has an audio track with spoken narration, then try again.'
const SERVER_ERROR_MESSAGE = 'The server could not process this video. Please try again.'

/** Interpret the answer of POST /upload. */
function readUploadResponse(xhr) {
  if (xhr.status === 413) throw new ApiError('The video is larger than the 500 MB upload limit.', 413)

  let data = null
  try {
    data = JSON.parse(xhr.responseText || 'null')
  } catch {
    data = null
  }

  if (data && typeof data === 'object') {
    const status = data.status ?? data.processing_status
    const filename = data.report_filename ?? data.filename
    if (status === 'failed') return { kind: 'failed', message: data.message || FAILED_MESSAGE }
    if (xhr.status < 400 && status !== 'error' && isValidReportName(filename)) return { kind: 'completed', filename }
    const detail = data.error || data.message
    if (xhr.status === 400) throw new ApiError(detail || 'The server did not receive a video file. Please choose the file again.', 400)
    throw new ApiError(detail || (xhr.status >= 500 ? SERVER_ERROR_MESSAGE : `The server could not process the upload (${xhr.status}).`), xhr.status)
  }

  // Not JSON: an HTML report page links to /download_pdf/<report json filename>.
  const match = (xhr.responseText || '').match(/\/download_pdf\/([A-Za-z0-9_-]+\.json)/)
  if (xhr.status < 400 && match) return { kind: 'completed', filename: match[1] }
  if (xhr.status >= 500) throw new ApiError(SERVER_ERROR_MESSAGE, xhr.status)
  throw new ApiError(`The server returned an unexpected response (${xhr.status}).`, xhr.status)
}

/**
 * Upload a site video and wait for the backend to process it.
 * XMLHttpRequest is used because fetch() cannot report upload progress. The browser sets
 * the multipart boundary itself; no Content-Type header is set manually.
 *
 * Resolves with { kind: 'completed', filename, report } or { kind: 'failed', message }.
 * Rejects with ApiError for network/server errors and cancellation (status -1).
 */
export function uploadVideo(file, { onProgress, onUploaded } = {}) {
  const xhr = new XMLHttpRequest()
  const promise = new Promise((resolve, reject) => {
    const body = new FormData()
    body.append('video', file)

    xhr.open('POST', `${API_BASE}/upload`)
    xhr.setRequestHeader('Accept', 'application/json')
    xhr.timeout = 0 // processing runs inside this request and can take several minutes

    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded, e.total)
    xhr.upload.onload = () => onUploaded?.()

    xhr.onload = async () => {
      try {
        const result = readUploadResponse(xhr)
        if (result.kind === 'completed') result.report = await getReport(result.filename)
        resolve(result)
      } catch (err) {
        reject(err)
      }
    }
    xhr.onerror = () => reject(new ApiError(NETWORK_MESSAGE, 0))
    xhr.onabort = () => reject(new ApiError('Upload cancelled.', -1))

    xhr.send(body)
  })
  return { promise, abort: () => xhr.abort() }
}

// One-time cleanup: the temporary mock (removed) listed sample reports in this browser's
// report register. They do not exist on the real backend, so drop them.
;(function clearMockLeftovers() {
  try {
    if (!localStorage.getItem('vc.mock.seeded.v1') && !localStorage.getItem('vc.mock.reports.v1')) return
    const mockNames = new Set(['report_20261211_130817.json', ...Object.keys(JSON.parse(localStorage.getItem('vc.mock.reports.v1') || '{}'))])
    const list = JSON.parse(localStorage.getItem('vc.reports.v1') || '[]')
    if (Array.isArray(list)) localStorage.setItem('vc.reports.v1', JSON.stringify(list.filter((r) => !mockNames.has(r.filename))))
    localStorage.removeItem('vc.mock.seeded.v1')
    localStorage.removeItem('vc.mock.reports.v1')
  } catch {
    /* storage unavailable: nothing to clean */
  }
})()
