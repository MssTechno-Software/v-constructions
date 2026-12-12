import { Check, CircleX, LoaderCircle } from 'lucide-react'
import { useElapsed } from '../../hooks/useElapsed'
import { formatBytes, formatClock } from '../../utils/format'

function StepIcon({ state }) {
  if (state === 'done')
    return (
      <span className="flex h-8 w-8 animate-pop items-center justify-center rounded-full bg-emerald text-white shadow-[0_6px_14px_-6px_rgb(18_145_132/0.8)]">
        <Check size={16} strokeWidth={2.6} aria-hidden="true" />
      </span>
    )
  if (state === 'active')
    return (
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow-brand">
        <span className="absolute inset-0 animate-ping rounded-full bg-brand/30" aria-hidden="true" />
        <LoaderCircle size={15} strokeWidth={2.6} className="animate-spin" aria-hidden="true" />
      </span>
    )
  if (state === 'error')
    return (
      <span className="flex h-8 w-8 animate-pop items-center justify-center rounded-full bg-danger text-white">
        <CircleX size={16} strokeWidth={2.4} aria-hidden="true" />
      </span>
    )
  return <span className="h-8 w-8 rounded-full border-2 border-dashed border-line bg-surface" aria-hidden="true" />
}

/**
 * Upload progress is measured (bytes sent). Server-side processing reports no
 * intermediate progress, so it is shown as an indeterminate bar with elapsed time.
 */
export function ProcessingStatus({ upload }) {
  const { phase, loaded, total, startedAt, processingStartedAt, finishedAt } = upload
  const uploading = phase === 'uploading'
  const processing = phase === 'processing'
  const uploadElapsed = useElapsed(startedAt, uploading, processingStartedAt ?? finishedAt)
  const processElapsed = useElapsed(processingStartedAt, processing, finishedAt)
  const pct = total ? Math.min(100, Math.round((loaded / total) * 100)) : 0

  const uploadState = uploading ? 'active' : phase === 'error' && !processingStartedAt ? 'error' : 'done'
  const processState = processing ? 'active' : phase === 'done' ? 'done' : phase === 'failed' || (phase === 'error' && processingStartedAt) ? 'error' : 'pending'
  const reportState = phase === 'done' ? 'done' : phase === 'failed' ? 'error' : 'pending'

  const steps = [
    {
      key: 'upload',
      state: uploadState,
      title: 'Upload video',
      detail: uploading ? `${formatBytes(loaded)} of ${formatBytes(total)}` : `${formatBytes(total)} sent in ${formatClock(uploadElapsed)}`,
      body: uploading && (
        <div className="mt-2.5">
          <div className="h-2 overflow-hidden rounded-full bg-brand-tint" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-soft transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
          </div>
          <p className="tabular mt-1.5 text-xs text-muted">{pct}% uploaded</p>
        </div>
      ),
    },
    {
      key: 'process',
      state: processState,
      title: 'Process site recording',
      detail:
        processState === 'pending'
          ? 'Waiting for upload'
          : processing
            ? `Running for ${formatClock(processElapsed)}`
            : processingStartedAt
              ? `Finished in ${formatClock(processElapsed)}`
              : '',
      body: processing && (
        <div className="mt-2.5">
          <div className="h-2 overflow-hidden rounded-full bg-brand-tint" role="progressbar" aria-label="Processing, duration unknown">
            <div className="h-full w-2/5 animate-indeterminate rounded-full bg-gradient-to-r from-brand/0 via-brand to-brand/0" />
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            The server is extracting the audio, transcribing and analysing the narration, capturing photos and preparing the report.
            It does not report progress for these steps. You can use other pages meanwhile, but keep this browser tab open.
          </p>
        </div>
      ),
    },
    {
      key: 'report',
      state: reportState,
      title: 'Report ready',
      detail: phase === 'done' ? 'Added to Reports' : phase === 'failed' ? 'Processing failed' : '',
    },
  ]

  return (
    <ol className="space-y-0">
      {steps.map((s, i) => (
        <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
          {i < steps.length - 1 && (
            <span className={`absolute left-[15px] top-9 bottom-1 w-0.5 rounded transition-colors duration-500 ${s.state === 'done' ? 'bg-emerald/50' : 'bg-line'}`} aria-hidden="true" />
          )}
          <StepIcon state={s.state} />
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className={`text-[15px] font-semibold ${s.state === 'pending' ? 'text-muted' : 'text-text'}`}>{s.title}</p>
              {s.detail && <p className="tabular text-xs text-muted">{s.detail}</p>}
            </div>
            {s.body}
          </div>
        </li>
      ))}
    </ol>
  )
}
