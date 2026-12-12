import { Link, useNavigate } from 'react-router'
import { ChevronRight, FileDown, FileJson, X } from 'lucide-react'
import { Badge, StatusBadge } from '../ui/Badge'
import { jsonUrl, pdfUrl } from '../../services/api'
import { formatDate, formatTime, originalVideoName, reportNumber } from '../../utils/format'

function Count({ value, tone }) {
  if (!value) return <span className="text-faint">—</span>
  const color = tone === 'danger' ? 'text-danger font-medium' : tone === 'warning' ? 'text-warning font-medium' : 'text-text'
  return <span className={`tabular ${color}`}>{value}</span>
}

const iconBtn = 'flex h-8 w-8 items-center justify-center rounded-lg text-slate transition-colors hover:bg-brand-tint hover:text-brand-strong'

function RowActions({ entry, onRemove }) {
  return (
    <div className="flex items-center justify-end gap-0.5" onClick={(e) => e.stopPropagation()}>
      {entry.filename && (
        <>
          <a href={pdfUrl(entry.filename)} className={iconBtn} title="Download PDF" aria-label={`Download PDF for ${reportNumber(entry.filename)}`}>
            <FileDown size={16} strokeWidth={1.9} />
          </a>
          <a href={jsonUrl(entry.filename)} className={iconBtn} title="Download JSON" aria-label={`Download JSON for ${reportNumber(entry.filename)}`}>
            <FileJson size={16} strokeWidth={1.9} />
          </a>
        </>
      )}
      {onRemove && (
        <button type="button" onClick={() => onRemove(entry)} className={iconBtn} title="Remove from this list" aria-label="Remove from this list">
          <X size={16} strokeWidth={1.9} />
        </button>
      )}
    </div>
  )
}

function Status({ entry }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <StatusBadge status={entry.processing_status} />
      {entry.transcription_failed && <Badge tone="warning">Transcription failed</Badge>}
    </div>
  )
}

const label = (entry) => (entry.filename ? reportNumber(entry.filename) : 'Processing run')

/**
 * Report register. Table on md+ screens, stacked rows on small screens.
 * Failed runs have no report file (the backend does not return one), so they are not links.
 */
export function ReportsTable({ reports, compact = false, onRemove }) {
  const navigate = useNavigate()

  return (
    <>
      <div className={`hidden overflow-x-auto ${compact ? "2xl:block" : "xl:block"}`}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line-soft bg-soft-grey/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              <th scope="col" className="px-5 py-2.5 font-medium">Report</th>
              <th scope="col" className={`px-3 py-2.5 font-medium ${compact ? 'hidden 2xl:table-cell' : ''}`}>Source video</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Completed</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Pending</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Issues</th>
              {!compact && <th scope="col" className="px-3 py-2.5 text-right font-medium">Photos</th>}
              <th scope="col" className="px-5 py-2.5 text-right font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {reports.map((r) => {
              const c = r.counts
              const dash = <span className="text-faint">—</span>
              return (
                <tr
                  key={r.id}
                  onClick={r.filename ? () => navigate(`/reports/${r.filename}`) : undefined}
                  className={`group transition-colors ${r.filename ? 'cursor-pointer hover:bg-brand-tint/40' : ''}`}
                >
                  <td className="whitespace-nowrap px-5 py-3.5">
                    {r.filename ? (
                      <Link to={`/reports/${r.filename}`} className="tabular font-medium text-text transition-colors group-hover:text-brand-strong" onClick={(e) => e.stopPropagation()}>
                        {label(r)}
                      </Link>
                    ) : (
                      <span className="font-medium text-slate">{label(r)}</span>
                    )}
                    <p className="tabular mt-0.5 text-xs text-muted">{formatDate(r.timestamp)} · {formatTime(r.timestamp)}</p>
                  </td>
                  <td className={`max-w-[260px] px-3 py-3 ${compact ? 'hidden 2xl:table-cell' : ''}`}>
                    <p className="truncate text-slate" title={originalVideoName(r.video_filename)}>{originalVideoName(r.video_filename) || '—'}</p>
                    {!r.filename && r.error_message && <p className="mt-0.5 line-clamp-2 text-xs text-danger">{r.error_message}</p>}
                  </td>
                  <td className="px-3 py-3"><Status entry={r} /></td>
                  <td className="px-3 py-3 text-right">{c ? <Count value={c.tasks_completed} /> : dash}</td>
                  <td className="px-3 py-3 text-right">{c ? <Count value={c.pending_tasks} tone="warning" /> : dash}</td>
                  <td className="px-3 py-3 text-right">{c ? <Count value={c.issues} tone="danger" /> : dash}</td>
                  {!compact && <td className="px-3 py-3 text-right">{c ? <Count value={c.photos} /> : dash}</td>}
                  <td className="px-5 py-2"><RowActions entry={r} onRemove={onRemove} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className={`divide-y divide-line-soft ${compact ? "2xl:hidden" : "xl:hidden"}`}>
        {reports.map((r) => {
          const body = (
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="tabular truncate text-sm font-medium text-text">{label(r)}</p>
                <Status entry={r} />
              </div>
              <p className="mt-0.5 truncate text-xs text-muted">{formatDate(r.timestamp)} · {originalVideoName(r.video_filename)}</p>
              {r.counts ? (
                <p className="tabular mt-1.5 text-xs text-slate">
                  {r.counts.tasks_completed} completed · {r.counts.pending_tasks} pending · <span className={r.counts.issues ? 'text-danger' : ''}>{r.counts.issues} issues</span>
                </p>
              ) : (
                r.error_message && <p className="mt-1.5 line-clamp-2 text-xs text-danger">{r.error_message}</p>
              )}
            </div>
          )
          return (
            <li key={r.id} className="flex items-center">
              {r.filename ? (
                <Link to={`/reports/${r.filename}`} className="flex min-w-0 flex-1 items-center gap-3 py-3.5 pl-4 pr-2 transition-colors active:bg-canvas">
                  {body}
                  <ChevronRight size={16} className="shrink-0 text-faint" aria-hidden="true" />
                </Link>
              ) : (
                <div className="flex min-w-0 flex-1 py-3.5 pl-4 pr-2">{body}</div>
              )}
              {onRemove && (
                <button type="button" onClick={() => onRemove(r)} className={`${iconBtn} mr-2 shrink-0`} aria-label="Remove from this list">
                  <X size={16} strokeWidth={1.9} />
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
