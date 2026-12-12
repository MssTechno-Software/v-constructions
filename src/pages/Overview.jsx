import { ArrowRight, CircleDashed, CircleX, ClipboardList, CloudUpload, FileDown, FileText, LoaderCircle, Mic, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Alert'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { ReportsTable } from '../components/report/ReportsTable'
import { useAsync } from '../hooks/useAsync'
import { useUpload } from '../hooks/useUpload'
import { useReportHistory } from '../hooks/useReportHistory'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getReport } from '../services/api'
import { cleanList, formatDateTime, originalVideoName, plural, reportNumber, timeAgo } from '../utils/format'

const STAT_TONES = {
  indigo: 'bg-brand-tint text-brand-strong',
  coral: 'bg-coral-tint text-coral-strong',
  amber: 'bg-accent-tint text-warning',
  slate: 'bg-soft-grey text-slate',
}

function Stat({ label, value, hint, tone = 'indigo', icon: Icon, index = 0, valueTone }) {
  return (
    <div
      style={{ animationDelay: `${index * 60}ms` }}
      className="group animate-enter rounded-2xl border border-line/80 bg-surface p-5 shadow-soft transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${STAT_TONES[tone]}`}>
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <p className={`tabular mt-2 text-[32px] font-semibold leading-none tracking-tight ${valueTone || 'text-text'}`}>{value}</p>
      {hint && <p className="mt-2.5 truncate text-xs text-muted">{hint}</p>}
    </div>
  )
}

const WORKFLOW = [
  { icon: CloudUpload, title: 'Upload a walkthrough', text: 'Record the site walkthrough with spoken narration and upload the video.' },
  { icon: Mic, title: 'Narration is processed', text: 'The audio is transcribed and organised into report sections, with photos from the video.' },
  { icon: ClipboardList, title: 'Review the report', text: 'Completed work, pending tasks, issues, materials, next steps and weather.' },
  { icon: FileDown, title: 'Export', text: 'Download the report as PDF or JSON, or print it for the site file.' },
]

function LatestReport({ entry }) {
  const { data: report, loading, error, reload } = useAsync(() => getReport(entry.filename), [entry.filename])
  const issues = cleanList(report?.delays)
  const nextSteps = cleanList(report?.next_steps)

  return (
    <Panel
      title="Latest site report"
      icon={FileText}
      actions={<Button size="sm" variant="ghost" to={`/reports/${entry.filename}`} iconRight={ArrowRight}>Open</Button>}
      bodyClassName="p-0"
    >
      <div className="border-b border-line-soft px-5 py-4">
        <p className="tabular text-sm font-medium text-text">{reportNumber(entry.filename)}</p>
        <p className="mt-0.5 text-xs text-muted">
          {formatDateTime(entry.timestamp)} · {originalVideoName(entry.video_filename)}
        </p>
        {entry.weather && (
          <p className="tabular mt-1 text-xs text-muted">
            {entry.weather.conditions}, {entry.weather.temperature} · {entry.weather.location}
          </p>
        )}
      </div>
      {loading ? (
        <div className="space-y-3 p-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-4/5" />
        </div>
      ) : error ? (
        <div className="p-5">
          <Alert title="Report unavailable" onRetry={reload}>{error.message}</Alert>
        </div>
      ) : (
        <div className="space-y-5 p-5">
          {report.transcription?.error && (
            <p className="rounded-md border border-warning/25 bg-warning-tint px-3 py-2 text-xs text-warning">
              Transcription failed for this video, so the report has no recorded content.
            </p>
          )}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Issues & concerns</p>
            {issues.length ? (
              <ul className="space-y-1.5">
                {issues.slice(0, 4).map((x, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-5 text-text">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-coral" aria-hidden="true" />
                    {x}
                  </li>
                ))}
                {issues.length > 4 && <li className="pl-4 text-xs text-muted">+ {issues.length - 4} more</li>}
              </ul>
            ) : (
              <p className="text-sm text-muted">No issues reported.</p>
            )}
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Next steps</p>
            {nextSteps.length ? (
              <ol className="space-y-1.5">
                {nextSteps.slice(0, 3).map((x, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-5 text-text">
                    <span className="tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[10px] font-semibold text-brand-strong">{i + 1}</span>
                    {x}
                  </li>
                ))}
                {nextSteps.length > 3 && <li className="pl-5 text-xs text-muted">+ {nextSteps.length - 3} more</li>}
              </ol>
            ) : (
              <p className="text-sm text-muted">No next steps recorded.</p>
            )}
          </div>
        </div>
      )}
    </Panel>
  )
}

export default function Overview() {
  useDocumentTitle('Overview')
  const upload = useUpload()
  const history = useReportHistory()

  const completed = history.filter((r) => r.processing_status === 'completed')
  const failed = history.filter((r) => r.processing_status !== 'completed')
  const sum = (key) => completed.reduce((n, r) => n + (r.counts?.[key] || 0), 0)
  const latest = completed[0]
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <>
      <section className="relative mb-7 animate-enter overflow-hidden rounded-2xl bg-[radial-gradient(90%_140%_at_100%_0%,rgb(18_145_132/0.35),transparent_55%),linear-gradient(135deg,#151b3b,#222c63_60%,#2f3d8f)] px-6 py-7 text-white shadow-lift sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_100%_at_100%_0%,#000,transparent)]" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">{today}</p>
            <h1 className="mt-1.5 text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]">Site operations overview</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-6 text-white/75">Progress recorded from site walkthrough videos: work completed, open items and issues.</p>
          </div>
          <Link
            to="/reports/new"
            className="group/btn inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-white px-5 text-sm font-semibold text-ink shadow-lift transition-all duration-200 hover:-translate-y-px hover:bg-brand-tint active:scale-[0.98] sm:self-auto"
          >
            <CloudUpload size={17} strokeWidth={1.9} aria-hidden="true" />
            New site report
          </Link>
        </div>
      </section>

      {upload.busy && (
        <div className="mb-6">
          <Alert tone="info" title={upload.phase === 'uploading' ? 'Uploading site video' : 'Processing site video'} action={<Button size="sm" to="/reports/new">View progress</Button>}>
            <span className="inline-flex items-center gap-2">
              <LoaderCircle size={14} className="animate-spin text-accent-strong" aria-hidden="true" />
              {upload.file?.name}
            </span>
          </Alert>
        </div>
      )}

      {history.length === 0 ? (
        <Panel bodyClassName="p-0">
          <EmptyState
            icon={FileText}
            title="No site reports yet"
            description="Upload a site walkthrough video with spoken narration to produce a report. Reports you create or open in this browser are listed here."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="primary" icon={CloudUpload} to="/reports/new">Upload site video</Button>
                <Button to="/reports?open=1">Open an existing report</Button>
              </div>
            }
          />
          <ol className="grid gap-px overflow-hidden rounded-b-2xl border-t border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW.map((s, i) => (
              <li key={s.title} className="bg-surface px-5 py-6 transition-colors hover:bg-ivory">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="tabular flex h-7 w-7 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-white shadow-brand">{i + 1}</span>
                  <s.icon size={16} className="text-brand" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-text">{s.title}</p>
                <p className="mt-1 text-sm leading-5 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Panel>
      ) : (
        <>
          <section aria-label="Totals" className="mb-2 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat index={0} icon={FileText} tone="indigo" label="Site reports" value={completed.length} hint={latest ? `Latest ${timeAgo(latest.timestamp)}` : 'None yet'} />
            <Stat index={1} icon={TriangleAlert} tone="coral" label="Issues reported" value={sum('issues')} valueTone={sum('issues') ? 'text-coral-strong' : ''} hint={`Across ${plural(completed.length, 'report')}`} />
            <Stat index={2} icon={CircleDashed} tone="amber" label="Pending tasks recorded" value={sum('pending_tasks')} valueTone={sum('pending_tasks') ? 'text-warning' : ''} hint={`${sum('tasks_completed')} tasks completed`} />
            <Stat index={3} icon={CircleX} tone="slate" label="Failed processing runs" value={failed.length} valueTone={failed.length ? 'text-danger' : ''} hint={failed[0] ? `Last ${timeAgo(failed[0].timestamp)}` : 'No failures'} />
          </section>
          <p className="mb-7 mt-3 text-xs text-muted">Totals cover the reports created or opened in this browser.</p>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel
              className="xl:col-span-2"
              title="Recent reports"
              icon={FileText}
              meta={history.length}
              actions={<Button size="sm" variant="ghost" to="/reports" iconRight={ArrowRight}>All reports</Button>}
              bodyClassName="p-0"
            >
              <ReportsTable reports={history.slice(0, 6)} compact />
            </Panel>
            {latest ? (
              <LatestReport entry={latest} />
            ) : (
              <Panel title="Latest site report" icon={FileText} bodyClassName="p-0">
                <EmptyState compact icon={FileText} title="No completed reports" description="Only failed processing runs are recorded so far." />
              </Panel>
            )}
          </div>
        </>
      )}
    </>
  )
}
