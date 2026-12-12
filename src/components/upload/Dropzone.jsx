import { useRef, useState } from 'react'
import { CloudUpload } from 'lucide-react'
import { Button } from '../ui/Button'
import { fileExtension, formatBytes } from '../../utils/format'

/** Drag-and-drop / browse area with client-side type and size validation (the server re-checks both). */
export function Dropzone({ extensions, maxBytes, onFile, onReject }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)

  const accept = extensions.map((e) => `.${e}`).join(',')

  const handle = (files) => {
    const file = files?.[0]
    if (!file) return
    const ext = fileExtension(file.name)
    if (!extensions.includes(ext)) {
      onReject(`“${file.name}” is not a supported video format. Use ${extensions.map((e) => e.toUpperCase()).join(', ')}.`)
      return
    }
    if (file.size > maxBytes) {
      onReject(`“${file.name}” is ${formatBytes(file.size)}. The upload limit is ${formatBytes(maxBytes)}.`)
      return
    }
    if (file.size === 0) {
      onReject(`“${file.name}” is empty.`)
      return
    }
    onFile(file)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        handle(e.dataTransfer.files)
      }}
      className={`group relative flex flex-col items-center overflow-hidden rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-300 sm:py-16 ${
        over ? 'scale-[1.01] border-brand bg-brand-tint' : 'border-[#c9d0e6] bg-gradient-to-b from-ivory to-brand-tint/40 hover:border-brand/45'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgb(75_91_220/0.10)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" aria-hidden="true" />
      <div
        className={`relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border bg-white shadow-soft transition-all duration-300 ${
          over ? 'scale-110 border-brand text-brand' : 'animate-float border-line text-brand group-hover:border-brand/40'
        }`}
      >
        <CloudUpload size={28} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <p className="relative text-lg font-semibold text-text">{over ? 'Release to add the video' : 'Drag and drop your site video'}</p>
      <p className="relative mt-1 text-sm text-muted">A narrated walkthrough becomes a complete site progress report</p>
      <Button variant="primary" size="lg" className="relative mt-6" onClick={() => input.current?.click()}>
        Choose video file
      </Button>
      <div className="relative mt-6 flex flex-wrap justify-center gap-1.5">
        {extensions.map((e) => (
          <span key={e} className="rounded-full border border-line bg-white/80 px-2 py-0.5 text-[11px] font-medium tracking-wide text-slate">
            {e.toUpperCase()}
          </span>
        ))}
        <span className="rounded-full border border-brand/20 bg-brand-tint px-2 py-0.5 text-[11px] font-medium text-brand-strong">up to {formatBytes(maxBytes)}</span>
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose site video"
        onChange={(e) => {
          handle(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}
