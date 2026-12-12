import { CalendarDays, CircleCheck, CloudSun, Film, Mic, TriangleAlert } from 'lucide-react'
import { LogoMark } from '../layout/Logo'
import { formatDate, formatTime, originalVideoName, plural, reportNumber } from '../../utils/format'

function MetaTile({ icon: Icon, label, primary, secondary, title }) {
  return (
    <div className="print-avoid flex min-w-0 gap-3 rounded-xl border border-forest/10 bg-white/75 p-3.5 backdrop-blur-sm print:bg-white">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mint text-emerald-strong" aria-hidden="true">
        <Icon size={17} strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        <p className="mt-0.5 truncate text-sm font-medium text-forest print:whitespace-normal print:break-all" title={title ?? primary}>{primary}</p>
        {secondary && <p className="tabular truncate text-xs text-muted print:whitespace-normal">{secondary}</p>}
      </div>
    </div>
  )
}

/** Report letterhead: brand, title, identifiers and recording particulars. */
export function ReportHero({ filename, report, photoCount }) {
  const weather = report.weather
  const segments = report.transcription?.segments?.length ?? 0
  const words = report.transcription?.stats?.word_count ?? 0
  const video = originalVideoName(report.video_filename) || 'Not recorded'
  const longDate = report.timestamp
    ? new Date(report.timestamp).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : null

  return (
    <header className="report-hero report-card relative overflow-hidden rounded-2xl border border-forest/10 bg-gradient-to-br from-ivory via-white to-mint shadow-soft print:rounded-xl">
      <div className="h-1.5 bg-gradient-to-r from-forest via-brand to-emerald" aria-hidden="true" />
      <div className="report-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative p-5 sm:p-8 lg:p-10 print:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LogoMark solid tile="#1B2452" size={42} />
            <div className="leading-tight">
              <p className="text-base font-semibold tracking-tight text-forest">V Constructions</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-strong">Site Reporting</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {report.transcription?.error ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 text-xs font-semibold text-warning">
                <TriangleAlert size={13} strokeWidth={2.4} aria-hidden="true" />
                Transcription failed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-white shadow-sm">
                <CircleCheck size={13} strokeWidth={2.4} aria-hidden="true" />
                Processing complete
              </span>
            )}
            {report.demo_mode && <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-slate">Demo data</span>}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:mt-10 lg:flex-row lg:items-end lg:justify-between print:mt-6 print:flex-row print:items-end print:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-strong">Daily site walkthrough</p>
            <h1 className="mt-2 text-[28px] font-semibold leading-[1.1] tracking-tight text-forest sm:text-4xl lg:text-[44px] print:text-[30px]">
              Site Progress Report
            </h1>
            {longDate && <p className="mt-2.5 text-[15px] text-slate">{longDate}</p>}
          </div>
          <div className="rounded-xl border border-forest/10 bg-white/80 px-4 py-3 lg:text-right print:text-right">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">Report ID</p>
            <p className="tabular mt-0.5 font-mono text-[15px] font-semibold text-forest">{reportNumber(filename)}</p>
          </div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4 print:mt-6 print:grid-cols-2 print:gap-2.5">
          <MetaTile icon={CalendarDays} label="Date & time" primary={formatDate(report.timestamp)} secondary={formatTime(report.timestamp)} />
          <MetaTile icon={Film} label="Source video" primary={video} secondary={photoCount ? `${plural(photoCount, 'photo')} extracted` : 'No photos extracted'} />
          <MetaTile
            icon={CloudSun}
            label={`Weather${weather?.location ? ` · ${weather.location.split(',')[0]}` : ''}`}
            primary={weather?.conditions ?? 'Not recorded'}
            secondary={weather ? `${weather.temperature} · Wind ${weather.wind_speed}` : null}
            title={weather?.location}
          />
          <MetaTile
            icon={Mic}
            label="Recording"
            primary={plural(segments, 'narration segment')}
            secondary={`${plural(words, 'word')} transcribed`}
          />
        </div>
      </div>
    </header>
  )
}
