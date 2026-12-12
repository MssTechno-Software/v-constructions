import { CircleAlert, Info, RefreshCw } from 'lucide-react'
import { Button } from './Button'

const TONES = {
  danger: { box: 'border-danger/25 bg-danger-tint', icon: 'text-danger', Icon: CircleAlert },
  info: { box: 'border-brand/20 bg-brand-tint/60', icon: 'text-brand', Icon: Info },
  warning: { box: 'border-warning/25 bg-warning-tint', icon: 'text-warning', Icon: CircleAlert },
}

export function Alert({ tone = 'danger', title, children, onRetry, action }) {
  const t = TONES[tone]
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl border p-4 animate-enter ${t.box}`}>
      <t.Icon size={18} strokeWidth={2} className={`mt-0.5 shrink-0 ${t.icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="text-sm font-semibold text-text">{title}</p>}
        {children && <div className="mt-0.5 text-sm leading-6 text-slate">{children}</div>}
      </div>
      {onRetry && <Button size="sm" icon={RefreshCw} onClick={onRetry}>Retry</Button>}
      {action}
    </div>
  )
}
