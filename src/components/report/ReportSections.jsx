import { CircleCheck, CircleDashed, Clock3, ListOrdered, Maximize2, Package, ShieldCheck, TriangleAlert } from 'lucide-react'
import { ReportSection } from './ReportSection'

function EmptyNote({ icon: Icon = CircleDashed, children, tone = 'text-faint' }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-ivory px-4 py-5 text-sm text-muted">
      <Icon size={18} strokeWidth={1.8} className={`shrink-0 ${tone}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

/* ------------------------------ 01 Completed work ------------------------------ */
export function CompletedWork({ tasks, onOpenPhoto }) {
  const anyPhoto = tasks.some((t) => t.photo)
  return (
    <ReportSection number={1} title="Completed work" icon={CircleCheck} tone="emerald" count={tasks.length} countLabel="task">
      {tasks.length ? (
        <ol className={`grid gap-4 ${anyPhoto ? 'sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-3' : ''} print:gap-2.5`}>
          {tasks.map((task, i) => (
            <li
              key={i}
              style={{ '--i': i }}
              className="stagger-item print-avoid group flex flex-col overflow-hidden rounded-xl border border-line/80 bg-white shadow-[0_1px_2px_rgba(23,63,53,0.04)] transition duration-300 hover:border-emerald/30 hover:shadow-lift print:shadow-none"
            >
              {task.photo && (
                <button
                  type="button"
                  onClick={() => onOpenPhoto(task.photoIndex)}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-soft-grey"
                  aria-label={`Enlarge photo for task ${i + 1}`}
                >
                  <img src={task.photo} alt={`Photo evidence for: ${task.description}`} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                  <span className="no-print absolute inset-0 bg-gradient-to-t from-forest/60 via-forest/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="no-print absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-forest opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
                    <Maximize2 size={12} aria-hidden="true" /> View photo
                  </span>
                </button>
              )}
              <div className="flex flex-1 gap-3.5 p-4 sm:p-5 print:gap-2.5 print:p-3">
                <span className="tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-[13px] font-semibold text-emerald-strong print:h-6 print:w-6 print:text-[8pt]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[15px] leading-6 text-text print:text-[9pt] print:leading-snug">{task.description}</p>
                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-strong">
                    <CircleCheck size={14} strokeWidth={2.2} aria-hidden="true" /> Completed
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyNote>No completed work was recorded in this walkthrough.</EmptyNote>
      )}
    </ReportSection>
  )
}

/* ------------------------------ 02 / 03 Open items ------------------------------ */
function ItemList({ items, icon: Icon, iconClass, accentClass }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li
          key={i}
          style={{ '--i': i }}
          className={`stagger-item print-avoid flex gap-3 rounded-xl border border-line/70 border-l-[3px] ${accentClass} bg-white px-4 py-3 transition-colors duration-200 hover:bg-ivory`}
        >
          <Icon size={17} strokeWidth={2} className={`mt-[3px] shrink-0 ${iconClass}`} aria-hidden="true" />
          <span className="break-words text-[15px] leading-6 text-text print:text-[10pt] print:leading-snug">{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function PendingTasks({ items }) {
  return (
    <ReportSection number={2} title="Pending tasks" icon={Clock3} tone="amber" count={items.length} countLabel="task" className="bg-gradient-to-b from-accent-tint/50 to-white">
      {items.length ? (
        <ItemList items={items} icon={CircleDashed} iconClass="text-accent-strong" accentClass="border-l-accent" />
      ) : (
        <EmptyNote>No pending tasks were recorded.</EmptyNote>
      )}
    </ReportSection>
  )
}

export function IssuesConcerns({ items }) {
  return (
    <ReportSection number={3} title="Issues & concerns" icon={TriangleAlert} tone="coral" count={items.length} countLabel="issue" className="bg-gradient-to-b from-coral-tint/60 to-white">
      {items.length ? (
        <ItemList items={items} icon={TriangleAlert} iconClass="text-coral" accentClass="border-l-coral" />
      ) : (
        <EmptyNote icon={ShieldCheck} tone="text-emerald">No delays or issues were reported.</EmptyNote>
      )}
    </ReportSection>
  )
}

/* ------------------------------ 04 Materials ------------------------------ */
export function MaterialsEquipment({ items }) {
  return (
    <ReportSection number={4} title="Materials & equipment" icon={Package} tone="champagne" count={items.length}>
      {items.length ? (
        <ul className="flex flex-wrap gap-2.5">
          {items.map((m, i) => (
            <li
              key={i}
              style={{ '--i': i }}
              className="stagger-item print-avoid inline-flex items-center gap-2 rounded-lg border border-champagne bg-champagne-soft px-3.5 py-2 text-sm font-medium text-bronze transition duration-200 hover:-translate-y-px hover:border-[#e2c39f] hover:shadow-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#d6a36d]" aria-hidden="true" />
              {m}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyNote>No materials or equipment were mentioned.</EmptyNote>
      )}
    </ReportSection>
  )
}

/* ------------------------------ 05 Next steps ------------------------------ */
export function NextSteps({ items }) {
  return (
    <ReportSection number={5} title="Next steps" icon={ListOrdered} tone="forest" count={items.length} countLabel="step">
      {items.length ? (
        <ol className="relative">
          {items.map((step, i) => (
            <li key={i} style={{ '--i': i }} className="stagger-item print-avoid relative flex gap-4 pb-4 last:pb-0">
              {i < items.length - 1 && (
                <span className="absolute left-[17px] top-10 bottom-0 w-px bg-gradient-to-b from-emerald/40 to-emerald/10" aria-hidden="true" />
              )}
              <span className="tabular relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-semibold text-white shadow-[0_0_0_4px_#eef0fe]">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1 rounded-xl border border-line/70 bg-white px-4 py-3 transition-colors duration-200 hover:border-emerald/30 hover:bg-ivory">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-strong">Step {i + 1}</p>
                <p className="mt-0.5 break-words text-[15px] leading-6 text-text print:text-[10pt] print:leading-snug">{step}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyNote>No next steps were recorded.</EmptyNote>
      )}
    </ReportSection>
  )
}
