import { useCallback, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { ToastContext } from '../../hooks/useToast'

const STYLES = {
  success: { Icon: CircleCheck, color: 'text-success' },
  error: { Icon: CircleAlert, color: 'text-danger' },
  info: { Icon: Info, color: 'text-slate' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const push = useCallback(
    (kind, title, { description, action, duration = kind === 'error' ? 8000 : 5000 } = {}) => {
      const id = nextId.current++
      setToasts((list) => [...list.slice(-3), { id, kind, title, description, action }])
      if (duration) setTimeout(() => dismiss(id), duration)
      return id
    },
    [dismiss],
  )

  const api = useMemo(
    () => ({
      success: (title, opts) => push('success', title, opts),
      error: (title, opts) => push('error', title, opts),
      info: (title, opts) => push('info', title, opts),
      dismiss,
    }),
    [push, dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end">
        {toasts.map((t) => {
          const { Icon, color } = STYLES[t.kind]
          return (
            <div
              key={t.id}
              role={t.kind === 'error' ? 'alert' : 'status'}
              className="pointer-events-auto flex w-full max-w-sm animate-toast gap-3 rounded-xl border border-line bg-surface/95 p-4 shadow-overlay backdrop-blur"
            >
              <Icon size={18} strokeWidth={2} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-text">{t.title}</p>
                {t.description && <p className="mt-0.5 text-sm leading-5 text-muted">{t.description}</p>}
                {t.action && <div className="mt-2">{t.action}</div>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="-m-1 h-7 w-7 shrink-0 rounded text-faint transition-colors hover:bg-line-soft hover:text-text"
                aria-label="Dismiss notification"
              >
                <X size={15} className="mx-auto" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
