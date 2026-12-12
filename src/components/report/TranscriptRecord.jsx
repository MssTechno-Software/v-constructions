import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Copy, ScrollText } from 'lucide-react'
import { ReportSection } from './ReportSection'
import { useToast } from '../../hooks/useToast'
import { formatClock, plural } from '../../utils/format'

const PREVIEW = 6

function Row({ segment, index }) {
  return (
    <li className={`transcript-row grid grid-cols-[72px_1fr] gap-3 px-4 py-3.5 sm:grid-cols-[104px_1fr] sm:gap-5 sm:px-6 print:grid-cols-[64px_1fr] print:py-1.5 ${index % 2 ? 'bg-ivory/70' : 'bg-white'}`}>
      <span className="pt-0.5">
        <span
          className="tabular inline-block rounded-md bg-mint px-2 py-0.5 font-mono text-xs font-medium text-emerald-strong"
          title={segment.end != null ? `${formatClock(segment.start)} – ${formatClock(segment.end)}` : undefined}
        >
          {formatClock(segment.start)}
        </span>
      </span>
      <p className="break-words text-[15px] leading-7 text-text print:text-[9.5pt] print:leading-normal">{segment.text?.trim()}</p>
    </li>
  )
}

/** Site narration as a timestamped inspection record, with copy and expand/collapse. */
export function TranscriptRecord({ transcription }) {
  const toast = useToast()
  const segments = transcription?.segments ?? []
  const text = transcription?.full_text || ''
  const words = transcription?.stats?.word_count ?? text.split(/\s+/).filter(Boolean).length
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const head = segments.slice(0, PREVIEW)
  const rest = segments.slice(PREVIEW)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
      toast.success('Transcript copied')
    } catch {
      toast.error('Could not copy the transcript')
    }
  }

  const actions = text ? (
    <button
      type="button"
      onClick={copy}
      className="no-print inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-slate transition-all duration-200 hover:border-emerald/30 hover:text-forest active:scale-[0.97]"
    >
      {copied ? <Check size={14} className="text-emerald" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy text'}
    </button>
  ) : null

  return (
    <ReportSection
      number={7}
      title="Site narration transcript"
      icon={ScrollText}
      tone="forest"
      description={text || segments.length ? `${plural(segments.length, 'segment')} · ${plural(words, 'word')}${transcription?.language ? ` · ${transcription.language.toUpperCase()}` : ''}` : undefined}
      actions={actions}
    >
      {!text && !segments.length ? (
        <p className="rounded-xl border border-dashed border-line bg-ivory px-4 py-5 text-sm text-muted">No narration was transcribed.</p>
      ) : segments.length ? (
        <div className="overflow-hidden rounded-xl border border-line/80">
          <ol className="divide-y divide-line-soft">
            {head.map((s, i) => <Row key={s.id ?? i} segment={s} index={i} />)}
          </ol>
          {rest.length > 0 && (
            <>
              {/* Collapsed rows stay in the document so printing always includes the full transcript. */}
              <div className={`grid transition-[grid-template-rows] duration-500 ease-out print:grid-rows-[1fr] ${expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden print:overflow-visible" inert={!expanded}>
                  <ol className="divide-y divide-line-soft border-t border-line-soft">
                    {rest.map((s, i) => <Row key={s.id ?? i + PREVIEW} segment={s} index={i + PREVIEW} />)}
                  </ol>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                aria-expanded={expanded}
                className="no-print flex w-full items-center justify-center gap-2 border-t border-line bg-soft-grey/70 px-4 py-3 text-sm font-medium text-forest transition-colors hover:bg-mint"
              >
                <ChevronDown size={16} className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                {expanded ? 'Show fewer segments' : `Show all ${segments.length} segments`}
              </button>
            </>
          )}
        </div>
      ) : (
        <p className="whitespace-pre-line rounded-xl border border-line/80 bg-ivory p-5 text-[15px] leading-7 text-text">{text}</p>
      )}
    </ReportSection>
  )
}
