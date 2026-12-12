import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, CloudUpload, FileText, FolderOpen, LoaderCircle, Search, SearchX, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Alert'
import { EmptyState } from '../components/ui/EmptyState'
import { ReportsTable } from '../components/report/ReportsTable'
import { useReportHistory } from '../hooks/useReportHistory'
import { useToast } from '../hooks/useToast'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getReport, isValidReportName } from '../services/api'
import { recordReport, removeEntry } from '../services/reportHistory'
import { originalVideoName, reportNumber } from '../utils/format'

const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
]

/** Reports already stored on the server are opened by file name (the backend has no listing endpoint). */
function OpenExisting({ onClose }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const file = name.trim().endsWith('.json') ? name.trim() : `${name.trim()}.json`
    if (!isValidReportName(file)) {
      setError('Enter a report file name such as report_20261211_130501.json.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const report = await getReport(file)
      recordReport(file, report)
      navigate(`/reports/${file}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="border-b border-line-soft bg-brand-tint/40 px-4 py-4 sm:px-5" noValidate>
      <label htmlFor="report-file" className="text-sm font-medium text-text">Open an existing report</label>
      <p className="mt-0.5 text-xs text-muted">Reports are stored on the server as report_&lt;date&gt;_&lt;time&gt;.json in static/reports.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id="report-file"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="report_20261211_130501.json"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'report-file-error' : undefined}
          className="h-10 w-full rounded-lg border border-line bg-surface px-3 font-mono text-sm text-text placeholder:text-faint transition-shadow focus:border-brand/50 focus:outline-none focus:ring-4 focus:ring-brand/10 sm:max-w-sm"
        />
        <div className="flex gap-2">
          <Button type="submit" variant="primary" icon={busy ? LoaderCircle : FolderOpen} disabled={busy || !name.trim()}>
            {busy ? 'Opening…' : 'Open report'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
      {error && <p id="report-file-error" role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </form>
  )
}

export default function Reports() {
  useDocumentTitle('Reports')
  const toast = useToast()
  const reports = useReportHistory()

  // Filters live in the URL so they survive navigation.
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const status = params.get('status') ?? 'all'
  const sort = params.get('sort') === 'oldest' ? 'oldest' : 'newest'
  const opening = params.get('open') === '1'
  const update = (key, value, fallback) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p)
        if (!value || value === fallback) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )

  const counts = useMemo(
    () => ({
      all: reports.length,
      completed: reports.filter((r) => r.processing_status === 'completed').length,
      failed: reports.filter((r) => r.processing_status !== 'completed').length,
    }),
    [reports],
  )

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = reports.filter((r) => {
      if (status === 'completed' && r.processing_status !== 'completed') return false
      if (status === 'failed' && r.processing_status === 'completed') return false
      if (!needle) return true
      return [r.filename && reportNumber(r.filename), originalVideoName(r.video_filename), r.filename].some((s) => s?.toLowerCase().includes(needle))
    })
    return sort === 'oldest' ? [...list].reverse() : list
  }, [reports, q, status, sort])

  const remove = (entry) => {
    removeEntry(entry.id)
    toast.info('Removed from this list', { description: entry.filename ? 'The report file is still stored on the server.' : undefined })
  }

  return (
    <>
      <PageHeader
        title="Reports"
        description="Site reports created or opened in this browser, including processing runs that failed."
        actions={
          <>
            <Button icon={FolderOpen} onClick={() => update('open', opening ? '' : '1', '')} aria-expanded={opening}>
              Open existing
            </Button>
            <Button variant="primary" icon={CloudUpload} to="/reports/new">New site report</Button>
          </>
        }
      />

      <Panel bodyClassName="p-0">
        {opening && <OpenExisting onClose={() => update('open', '', '')} />}

        {reports.length > 0 && (
          <div className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden="true" />
              <input
                type="search"
                value={q}
                onChange={(e) => update('q', e.target.value, '')}
                placeholder="Search report no. or video"
                aria-label="Search reports"
                className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-8 text-sm text-text placeholder:text-faint transition-shadow focus:border-brand/50 focus:outline-none focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button type="button" onClick={() => update('q', '', '')} className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-faint hover:bg-line-soft hover:text-text" aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="radiogroup" aria-label="Filter by status" className="inline-flex rounded-lg border border-line bg-soft-grey p-0.5">
                {STATUSES.map((s) => {
                  const on = status === s.value
                  return (
                    <button
                      key={s.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => update('status', s.value, 'all')}
                      className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-all duration-200 ${on ? "bg-surface text-brand-strong shadow-card" : "text-muted hover:text-text"}`}
                    >
                      {s.label}
                      <span className={`tabular text-xs ${on ? 'text-muted' : 'text-faint'}`}>{counts[s.value]}</span>
                    </button>
                  )
                })}
              </div>
              <Button
                size="sm"
                variant="ghost"
                icon={sort === 'newest' ? ArrowDownWideNarrow : ArrowUpNarrowWide}
                onClick={() => update('sort', sort === 'newest' ? 'oldest' : 'newest', 'newest')}
                aria-label={`Sorted ${sort} first. Change sort order`}
              >
                <span className="hidden sm:inline">{sort === 'newest' ? 'Newest first' : 'Oldest first'}</span>
              </Button>
            </div>
          </div>
        )}

        {reports.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No reports yet"
            description="Reports appear here after a site video is processed in this browser, or when you open an existing report by its file name."
            action={<Button variant="primary" icon={CloudUpload} to="/reports/new">Upload site video</Button>}
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No reports match these filters"
            description="Try a different search term or status."
            action={<Button onClick={() => setParams({}, { replace: true })}>Clear filters</Button>}
          />
        ) : (
          <>
            <ReportsTable reports={visible} onRemove={remove} />
            <p className="tabular border-t border-line px-5 py-3 text-xs text-muted">
              Showing {visible.length} of {reports.length} {reports.length === 1 ? 'entry' : 'entries'}
            </p>
          </>
        )}
      </Panel>
      {reports.length > 0 && (
        <div className="mt-4">
          <Alert tone="info">
            The server keeps no index of reports, so this list is kept in this browser. Removing an entry does not delete the report from the server.
          </Alert>
        </div>
      )}
    </>
  )
}
