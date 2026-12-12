import { useState } from 'react'
import { CircleX, FileVideo, Info, LoaderCircle, RotateCcw, ShieldCheck, Upload, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Alert'
import { Dropzone } from '../components/upload/Dropzone'
import { ProcessingStatus } from '../components/upload/ProcessingStatus'
import { VideoPreview } from '../components/upload/VideoPreview'
import { CompletionScreen } from '../components/upload/CompletionScreen'
import { useUpload } from '../hooks/useUpload'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { MAX_UPLOAD_BYTES, VIDEO_EXTENSIONS } from '../services/api'
import { fileExtension, formatBytes } from '../utils/format'

function FileRow({ file, children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand">
          <FileVideo size={18} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text" title={file.name}>{file.name}</p>
          <p className="tabular text-xs text-muted">{formatBytes(file.size)} · {fileExtension(file.name).toUpperCase()}</p>
        </div>
      </div>
      {children && <div className="flex shrink-0 gap-2">{children}</div>}
    </div>
  )
}

/** Backend reported that the video could not be processed. */
function FailedResult({ upload }) {
  return (
    <div className="animate-enter rounded-2xl border border-danger/20 bg-gradient-to-br from-white to-danger-tint p-6 shadow-soft">
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 animate-pop items-center justify-center rounded-full bg-danger text-white">
          <CircleX size={22} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-text">The video could not be processed</p>
          <p className="mt-1 text-sm leading-6 text-slate">{upload.result.message}</p>
          <Button className="mt-4" icon={RotateCcw} onClick={upload.reset}>Try another video</Button>
        </div>
      </div>
    </div>
  )
}

const GUIDANCE = [
  'The report is built from the spoken narration, so the video must have an audio track.',
  'Describe completed work, outstanding tasks, issues or delays, materials on site and next steps as you walk.',
  'Photos are taken from the video and attached to the completed-work items.',
  'Weather at the time of processing (Toronto) is added to the report.',
  'Processing runs while you wait and can take several minutes for longer videos.',
]

export default function NewReport() {
  useDocumentTitle('New site report')
  const upload = useUpload()
  const [selected, setSelected] = useState(null)
  const [rejection, setRejection] = useState(null)

  const extensions = VIDEO_EXTENSIONS
  const maxBytes = MAX_UPLOAD_BYTES
  const active = upload.phase !== 'idle'
  const file = active ? upload.file : selected

  const begin = () => {
    if (!selected) return
    upload.start(selected)
    setSelected(null)
  }

  if (upload.phase === 'done') {
    return (
      <>
        <PageHeader eyebrow="New site report" title="Report generated" description="Your walkthrough video has been processed. Review the results below or open the full report." />
        <CompletionScreen upload={upload} />
      </>
    )
  }

  const processing = upload.phase === 'uploading' || upload.phase === 'processing'

  return (
    <>
      <PageHeader
        eyebrow="Site reporting"
        title="New site report"
        description="Upload a narrated site walkthrough. The narration is transcribed and organised into a site progress report with photos from the video."
      />

      <ol className="no-print mb-6 grid grid-cols-3 gap-2 text-xs font-medium sm:text-sm" aria-label="Workflow">
        {['Choose video', 'Upload & process', 'Review report'].map((label, i) => {
          const current = active ? 1 : 0
          const state = i < current ? 'done' : i === current ? 'current' : 'todo'
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors duration-300 ${
                  state === 'done' ? 'bg-emerald text-white' : state === 'current' ? 'bg-brand text-white shadow-brand' : 'bg-white text-muted ring-1 ring-line'
                }`}
              >
                {i + 1}
              </span>
              <span className={`truncate ${state === 'todo' ? 'text-muted' : 'text-text'}`}>{label}</span>
              {i < 2 && <span className={`hidden h-px flex-1 sm:block ${state === 'done' ? 'bg-emerald/50' : 'bg-line'}`} aria-hidden="true" />}
            </li>
          )
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-6">
          <Panel
            title={processing ? 'Generating your report' : active ? 'Processing result' : 'Site video'}
            icon={processing ? LoaderCircle : Upload}
            description={processing ? 'Keep this tab open until processing finishes' : undefined}
          >
            {!file ? (
              <>
                <Dropzone
                  extensions={extensions}
                  maxBytes={maxBytes}
                  onFile={(f) => {
                    setRejection(null)
                    setSelected(f)
                  }}
                  onReject={setRejection}
                />
                {rejection && (
                  <div className="mt-4">
                    <Alert title="File not accepted">{rejection}</Alert>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-5">
                <VideoPreview file={file} />
                <FileRow file={file}>
                  {!active && (
                    <>
                      <Button icon={X} onClick={() => setSelected(null)}>Remove</Button>
                      <Button variant="primary" icon={Upload} onClick={begin} disabled={upload.busy}>
                        Upload and generate report
                      </Button>
                    </>
                  )}
                  {upload.phase === 'uploading' && <Button variant="danger" icon={X} onClick={upload.cancel}>Cancel upload</Button>}
                </FileRow>

                {active && (
                  <div className="rounded-xl border border-line-soft bg-ivory p-4 sm:p-5">
                    <ProcessingStatus upload={upload} />
                  </div>
                )}

                {upload.phase === 'failed' && <FailedResult upload={upload} />}

                {upload.phase === 'error' && (
                  <Alert
                    title="Upload failed"
                    action={
                      <div className="flex gap-2">
                        <Button size="sm" icon={RotateCcw} onClick={() => upload.start(upload.file)}>Retry</Button>
                        <Button size="sm" variant="ghost" onClick={upload.reset}>Choose another</Button>
                      </div>
                    }
                  >
                    {upload.error}
                  </Alert>
                )}
              </div>
            )}
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Before you upload" icon={Info}>
            <ul className="space-y-3.5">
              {GUIDANCE.map((g, i) => (
                <li key={g} className="flex gap-3 text-sm leading-5 text-slate">
                  <span className="tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[10px] font-semibold text-brand-strong">{i + 1}</span>
                  {g}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Accepted files" icon={ShieldCheck}>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Formats</dt>
                <dd className="text-right font-medium text-text">{extensions.map((e) => e.toUpperCase()).join(', ')}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Maximum size</dt>
                <dd className="tabular font-medium text-text">{formatBytes(maxBytes)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Audio</dt>
                <dd className="font-medium text-text">Required</dd>
              </div>
            </dl>
          </Panel>
        </aside>
      </div>
    </>
  )
}
