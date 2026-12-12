import { CircleCheck, Clock3, ListOrdered, Package, TriangleAlert } from 'lucide-react'
import { useReveal } from '../../hooks/useReveal'
import { TONES } from './tones'

/** KPI cards built only from the report's own counts. The bar shows each section's share of all recorded items. */
export function ReportSummary({ counts }) {
  const [ref, shown] = useReveal()
  const items = [
    { key: 'completed', label: 'Completed work', value: counts.completed, icon: CircleCheck, tone: 'emerald', href: '#section-1' },
    { key: 'pending', label: 'Pending tasks', value: counts.pending, icon: Clock3, tone: 'amber', href: '#section-2' },
    { key: 'issues', label: 'Issues & concerns', value: counts.issues, icon: TriangleAlert, tone: 'coral', href: '#section-3' },
    { key: 'materials', label: 'Materials & equipment', value: counts.materials, icon: Package, tone: 'champagne', href: '#section-4' },
    { key: 'next', label: 'Next steps', value: counts.next, icon: ListOrdered, tone: 'forest', href: '#section-5' },
  ]
  const total = items.reduce((n, i) => n + i.value, 0)

  return (
    <section ref={ref} aria-label="Report summary" className={`report-kpis reveal ${shown ? 'is-shown' : ''}`}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5 print:grid-cols-5 print:gap-2.5">
        {items.map((item, i) => {
          const t = TONES[item.tone]
          const share = total ? Math.round((item.value / total) * 100) : 0
          return (
            <li key={item.key} className={`stagger-item ${i === items.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`} style={{ '--i': i }}>
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById(item.href.slice(1))?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className={`report-card print-avoid group block h-full rounded-2xl border border-line/80 bg-gradient-to-b ${t.card} p-4 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-5 print:rounded-xl print:p-3.5`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset ${t.chip}`} aria-hidden="true">
                    <item.icon size={18} strokeWidth={1.9} />
                  </span>
                  <span className="tabular text-[11px] font-medium text-muted">{total ? `${share}%` : ''}</span>
                </div>
                <p className={`tabular mt-4 text-[34px] font-semibold leading-none tracking-tight ${item.value ? 'text-forest' : 'text-faint'} print:mt-3 print:text-[26px]`}>
                  {item.value}
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-tight text-slate">{item.label}</p>
                <div className="mt-4 h-1 overflow-hidden rounded-full bg-black/5 print:mt-3" aria-hidden="true">
                  <div
                    className={`kpi-bar h-full origin-left rounded-full ${t.bar} transition-transform delay-200 duration-700 ease-out`}
                    style={{ width: `${share}%`, transform: shown ? 'none' : 'scaleX(0)' }}
                  />
                </div>
              </a>
            </li>
          )
        })}
      </ul>
      {total > 0 && <p className="mt-2.5 text-right text-[11px] text-muted print:hidden">Bars show each section’s share of the {total} items recorded in this report.</p>}
    </section>
  )
}
