import { useEffect } from 'react'
import { useParams } from 'react-router'
import { Link } from 'react-router'
import { ArrowLeft, CloudUpload, FileJson, FileX } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Alert'
import { StatusBadge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { ReportDocument } from '../components/report/ReportDocument'
import { ReportActions } from '../components/report/ReportActions'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getReport, jsonUrl } from '../services/api'
import { recordReport, transcriptionFailed } from '../services/reportHistory'
import { formatDateTime, originalVideoName, reportNumber } from '../utils/format'

function DocumentSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-8" role="status" aria-label="Loading report">
      <div className="flex justify-between gap-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <Skeleton className="hidden h-8 w-32 sm:block" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
      <div className="mt-10 space-y-3">
        <Skeleton className="h-4 w-44" />
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
      </div>
    </div>
  )
}

/** A stored report whose processing failed (opened by file name). */
function FailedRun({ filename, report }) {
  return (
    <Panel title="Processing run" bodyClassName="p-0">
      <dl className="grid gap-px bg-line-soft sm:grid-cols-3 [&>div]:bg-surface">
        <div className="px-5 py-4">
          <dt className="text-xs font-medium text-muted">Status</dt>
          <dd className="mt-1.5"><StatusBadge status="failed" /></dd>
        </div>
        <div className="px-5 py-4">
          <dt className="text-xs font-medium text-muted">Recorded</dt>
          <dd className="tabular mt-1 text-sm text-text">{formatDateTime(report.timestamp)}</dd>
        </div>
        <div className="min-w-0 px-5 py-4">
          <dt className="text-xs font-medium text-muted">Source video</dt>
          <dd className="mt-1 truncate text-sm text-text">{originalVideoName(report.video_filename) || 'Not recorded'}</dd>
        </div>
      </dl>
      <div className="border-t border-line p-5">
        <Alert title="The video could not be processed">
          The server recorded this run as failed{report.error ? ` (${report.error})` : ''}. No report content was produced.
        </Alert>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="primary" icon={CloudUpload} to="/reports/new">Upload a video</Button>
          <Button href={jsonUrl(filename)} icon={FileJson}>Download run record</Button>
        </div>
      </div>
    </Panel>
  )
}

export default function ReportDetail() {
  const { filename } = useParams()
  useDocumentTitle(reportNumber(filename))
  const { data: report, loading, error, reload } = useAsync(() => getReport(filename), [filename])
  const ok = report?.processing_status === 'completed'

  // Keep this browser's report list in step with what the server holds.
  useEffect(() => {
    if (report) recordReport(filename, report)
  }, [filename, report])

  if (error) {
    return error.status === 0 ? (
      <Alert title="The report could not be loaded" onRetry={reload}>{error.message}</Alert>
    ) : (
      <Panel bodyClassName="p-0">
        <EmptyState
          icon={FileX}
          title="Report not available"
          description={`${reportNumber(filename)}: ${error.message}`}
          action={<Button icon={ArrowLeft} to="/reports">Back to reports</Button>}
        />
      </Panel>
    )
  }

  if (!loading && !ok) {
    return (
      <>
        <PageHeader eyebrow={reportNumber(filename)} title="Failed processing run" description={`${formatDateTime(report.timestamp)} · ${originalVideoName(report.video_filename)}`} />
        <FailedRun filename={filename} report={report} />
      </>
    )
  }

  // Running footer for the printed / saved PDF (A4 page margin boxes; ignored where unsupported).
  const printFooter = `@media print { @page {
    @bottom-left { content: "V Constructions  \\00B7  Site Progress Report  \\00B7  ${reportNumber(filename)}"; font: 500 7.5pt Inter, system-ui, sans-serif; color: #66717a; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 500 7.5pt Inter, system-ui, sans-serif; color: #66717a; }
  } }`

  return (
    <>
      <style>{printFooter}</style>
      <div className="no-print mb-5 flex flex-col gap-4 sm:mb-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link to="/reports" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-forest">
            <ArrowLeft size={15} aria-hidden="true" /> All reports
          </Link>
          <p className="mt-1 text-sm text-slate">
            {report ? `${formatDateTime(report.timestamp)} · ${originalVideoName(report.video_filename)}` : 'Loading report…'}
          </p>
        </div>
        {ok && <ReportActions filename={filename} />}
      </div>
      {ok && transcriptionFailed(report) && (
        <div className="no-print mb-6">
          <Alert tone="warning" title="Transcription failed for this video">
            The server could not transcribe the narration, so the report sections below are empty. Check the backend’s OpenAI API key and log, then upload the video again.
          </Alert>
        </div>
      )}
      {loading ? <DocumentSkeleton /> : <ReportDocument filename={filename} report={report} />}
    </>
  )
}
