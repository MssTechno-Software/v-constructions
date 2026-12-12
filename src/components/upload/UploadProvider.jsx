import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { uploadVideo } from '../../services/api'
import { UploadContext } from '../../hooks/useUpload'
import { useToast } from '../../hooks/useToast'
import { recordFailedRun, recordReport } from '../../services/reportHistory'

const IDLE = { phase: 'idle', file: null, loaded: 0, total: 0, startedAt: null, processingStartedAt: null, finishedAt: null, result: null, error: null }

/**
 * Phases (all driven by real events, no simulated progress):
 *   idle → uploading (bytes sent / total) → processing (server working, request open)
 *        → done (report completed) | failed (backend reported a processing error)
 *        | error (request failed: network, size limit, server error)
 */
export function UploadProvider({ children }) {
  const toast = useToast()
  const [state, setState] = useState(IDLE)
  const abortRef = useRef(null)

  const start = useCallback(
    (file) => {
      setState({ ...IDLE, phase: 'uploading', file, total: file.size, startedAt: Date.now() })
      const toProcessing = () =>
        setState((s) => (s.phase === 'uploading' ? { ...s, phase: 'processing', loaded: s.total, processingStartedAt: Date.now() } : s))

      const { promise, abort } = uploadVideo(file, {
        onProgress: (loaded, total) => {
          setState((s) => (s.phase === 'uploading' ? { ...s, loaded, total } : s))
          if (loaded >= total) toProcessing()
        },
        onUploaded: toProcessing,
      })
      abortRef.current = abort

      promise
        .then((result) => {
          const ok = result.kind === 'completed'
          if (ok) recordReport(result.filename, result.report)
          else recordFailedRun(file.name, result.message)
          setState((s) => ({ ...s, phase: ok ? 'done' : 'failed', result, finishedAt: Date.now() }))
          if (ok) {
            const link = (
              <Link to={`/reports/${result.filename}`} className="text-sm font-medium text-ink underline underline-offset-2 hover:text-accent-strong">
                Open report
              </Link>
            )
            if (result.report.transcription?.error) {
              toast.error('Transcription failed', { description: 'The report was saved without content. Check the backend’s OpenAI API key.', action: link })
            } else {
              toast.success('Site report ready', { description: file.name, action: link })
            }
          } else {
            toast.error('Processing failed', { description: result.message })
          }
        })
        .catch((err) => {
          if (err.status === -1) {
            setState(IDLE)
            toast.info('Upload cancelled')
            return
          }
          setState((s) => ({ ...s, phase: 'error', error: err.message, finishedAt: Date.now() }))
          toast.error('Upload failed', { description: err.message })
        })
        .finally(() => {
          abortRef.current = null
        })
    },
    [toast],
  )

  // Cancelling is only offered while bytes are still being sent; once the server has the
  // file it keeps processing regardless, and the result will appear under Reports.
  const cancel = useCallback(() => abortRef.current?.(), [])
  const reset = useCallback(() => setState(IDLE), [])

  const busy = state.phase === 'uploading' || state.phase === 'processing'

  useEffect(() => {
    if (!busy) return undefined
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [busy])

  const value = useMemo(() => ({ ...state, busy, start, cancel, reset }), [state, busy, start, cancel, reset])
  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>
}
