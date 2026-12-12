import { Camera, ImageOff, Maximize2 } from 'lucide-react'
import { ReportSection } from './ReportSection'

/** Photo evidence: the video frames the backend attached to completed-work items. */
export function PhotoGallery({ photos, onOpen }) {
  return (
    <ReportSection
      number={6}
      title="Photo evidence"
      icon={Camera}
      tone="emerald"
      count={photos.length}
      countLabel="photo"
      description={photos.length ? 'Frames captured from the site video, matched to completed work.' : undefined}
    >
      {photos.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 print:grid-cols-3 print:gap-3">
          {photos.map((p, i) => (
            <li key={i} style={{ '--i': i }} className="stagger-item print-avoid">
              <figure className="group">
                <button
                  type="button"
                  onClick={() => onOpen(i)}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-soft-grey ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-lift"
                  aria-label={`Enlarge photo ${i + 1}: ${p.caption}`}
                >
                  <img src={p.src} alt={p.caption} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                  <span className="no-print absolute inset-0 bg-gradient-to-t from-forest/70 via-forest/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="no-print absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 scale-90 items-center justify-center rounded-full bg-white/90 text-forest opacity-0 shadow-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                    <Maximize2 size={16} aria-hidden="true" />
                  </span>
                  <span className="tabular absolute left-2.5 top-2.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-forest shadow-sm">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </button>
                <figcaption className="mt-2 px-0.5">
                  <p className="line-clamp-2 text-[13px] leading-5 text-slate print:line-clamp-none print:text-[8.5pt]">{p.caption}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-line bg-gradient-to-b from-ivory to-white px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-emerald-strong" aria-hidden="true">
            <ImageOff size={22} strokeWidth={1.8} />
          </span>
          <p className="mt-4 text-[15px] font-semibold text-forest">No photo evidence in this report</p>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted">
            Photos from the video are attached to completed-work items. This report has no completed work with a photo.
          </p>
        </div>
      )}
    </ReportSection>
  )
}
