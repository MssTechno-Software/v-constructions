import { useCallback, useMemo, useState } from 'react'
import { Lightbox } from '../ui/Lightbox'
import { LogoMark } from '../layout/Logo'
import { ReportHero } from './ReportHero'
import { ReportSummary } from './ReportSummary'
import { CompletedWork, IssuesConcerns, MaterialsEquipment, NextSteps, PendingTasks } from './ReportSections'
import { PhotoGallery } from './PhotoGallery'
import { TranscriptRecord } from './TranscriptRecord'
import { cleanList, plural, reportNumber } from '../../utils/format'

/** The Site Progress Report, rendered from the report JSON exactly as stored by the backend. */
export function ReportDocument({ filename, report }) {
  const { tasks, photos } = useMemo(() => {
    const list = (report.tasks_completed ?? []).filter((t) => t?.description)
    let n = 0
    const withIndex = list.map((t) => ({ ...t, photoIndex: t.photo ? n++ : null }))
    return {
      tasks: withIndex,
      photos: withIndex.filter((t) => t.photo).map((t) => ({ src: t.photo, caption: t.description })),
    }
  }, [report.tasks_completed])

  const pending = cleanList(report.pending_tasks)
  const issues = cleanList(report.delays)
  const materials = cleanList(report.materials)
  const nextSteps = cleanList(report.next_steps)

  const [viewing, setViewing] = useState(null)
  const closeViewer = useCallback(() => setViewing(null), [])

  return (
    <article className="report-root space-y-5 sm:space-y-6 print:space-y-5">
      <ReportHero filename={filename} report={report} photoCount={photos.length} />
      <ReportSummary counts={{ completed: tasks.length, pending: pending.length, issues: issues.length, materials: materials.length, next: nextSteps.length }} />

      {/* Print-only contents list completing the cover page. */}
      <nav aria-hidden="true" className="hidden print:block print:rounded-xl print:border print:border-line print:px-6 print:py-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-emerald-strong">Report contents</p>
        <ol className="mt-3 divide-y divide-line-soft">
          {[
            ['Completed work', plural(tasks.length, 'task')],
            ['Pending tasks', plural(pending.length, 'task')],
            ['Issues & concerns', plural(issues.length, 'issue')],
            ['Materials & equipment', plural(materials.length, 'item')],
            ['Next steps', plural(nextSteps.length, 'step')],
            ['Photo evidence', plural(photos.length, 'photo')],
            ['Site narration transcript', plural(report.transcription?.segments?.length ?? 0, 'segment')],
          ].map(([name, count], i) => (
            <li key={name} className="flex items-baseline gap-3 py-2 text-[10pt]">
              <span className="tabular w-6 font-semibold text-emerald-strong">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1 font-medium text-forest">{name}</span>
              <span className="tabular text-muted">{count}</span>
            </li>
          ))}
        </ol>
      </nav>
      <div className="print-page-break" aria-hidden="true" />

      <CompletedWork tasks={tasks} onOpenPhoto={setViewing} />
      <div className="print-avoid grid gap-5 sm:gap-6 lg:grid-cols-2 lg:items-start print:grid-cols-2 print:items-start print:gap-4">
        <PendingTasks items={pending} />
        <IssuesConcerns items={issues} />
      </div>
      <div className="print-avoid grid gap-5 sm:gap-6 lg:grid-cols-2 lg:items-start print:grid-cols-2 print:items-start print:gap-4">
        <MaterialsEquipment items={materials} />
        <NextSteps items={nextSteps} />
      </div>
      <PhotoGallery photos={photos} onOpen={setViewing} />
      <TranscriptRecord transcription={report.transcription} />

      <footer className="report-card print-avoid flex flex-col items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-gradient-to-r from-ivory to-mint/60 px-5 py-4 sm:flex-row sm:px-7">
        <div className="flex items-center gap-2.5">
          <LogoMark solid tile="#1B2452" size={26} />
          <span className="text-sm font-semibold text-forest">V Constructions</span>
          <span className="text-sm text-muted">· Site Progress Report</span>
        </div>
        <span className="tabular font-mono text-xs font-medium text-slate">{reportNumber(filename)}</span>
      </footer>

      <Lightbox items={photos} index={viewing} onClose={closeViewer} onIndexChange={setViewing} />
    </article>
  )
}
