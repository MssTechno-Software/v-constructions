import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

/** Full-screen image viewer. items: [{ src, caption }]. */
export function Lightbox({ items, index, onClose, onIndexChange }) {
  const closeRef = useRef(null)
  const open = index != null && Boolean(items[index])

  // Focus management and scroll lock: once per open/close, so focus returns to the trigger.
  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndexChange((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndexChange((index - 1 + items.length) % items.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, index, items.length, onClose, onIndexChange])

  if (!open) return null
  const item = items[index]
  const nav = 'absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || 'Image viewer'}
      className="no-print fixed inset-0 z-50 flex animate-fade flex-col bg-[#0c1030]/95 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-5 py-3 text-sm text-white/80">
        <span className="tabular">{index + 1} / {items.length}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close viewer" className="flex h-9 w-9 items-center justify-center rounded-md text-white hover:bg-white/10">
          <X size={18} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-16" onClick={(e) => e.stopPropagation()}>
        <img key={index} src={item.src} alt={item.caption || ''} className="max-h-full max-w-full animate-zoom rounded-lg object-contain shadow-overlay" />
        {items.length > 1 && (
          <>
            <button type="button" className={`${nav} left-2 sm:left-4`} aria-label="Previous image" onClick={() => onIndexChange((index - 1 + items.length) % items.length)}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" className={`${nav} right-2 sm:right-4`} aria-label="Next image" onClick={() => onIndexChange((index + 1) % items.length)}>
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>
      {item.caption && <p className="px-5 pb-5 text-center text-sm text-white/85" onClick={(e) => e.stopPropagation()}>{item.caption}</p>}
    </div>
  )
}
