import { useReveal } from '../../hooks/useReveal'
import { plural } from '../../utils/format'
import { TONES } from './tones'

/** A numbered report section: white card, icon, eyebrow, title, item count; revealed on scroll. */
export function ReportSection({ number, title, icon: Icon, tone = 'forest', count, countLabel = 'item', description, actions, children, className = '' }) {
  const [ref, shown] = useReveal()
  const t = TONES[tone]
  return (
    <section
      ref={ref}
      aria-labelledby={`section-${number}`}
      className={`report-section report-card reveal ${shown ? 'is-shown' : ''} rounded-2xl border border-line/80 bg-surface p-5 shadow-soft sm:p-7 print:rounded-xl print:p-5 ${className}`}
    >
      <header className="print-keep-with-next mb-5 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${t.chip}`} aria-hidden="true">
            <Icon size={20} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-strong">Section {String(number).padStart(2, '0')}</p>
            <h2 id={`section-${number}`} className="text-lg font-semibold tracking-tight text-forest sm:text-xl">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {count != null && (
            <span className="tabular rounded-full border border-line bg-soft-grey px-3 py-1 text-xs font-medium text-slate">{plural(count, countLabel)}</span>
          )}
          {actions}
        </div>
      </header>
      {children}
    </section>
  )
}
