import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react'

const TONES = {
  neutral: 'bg-soft-grey text-slate border-line',
  success: 'bg-success-tint text-success border-success/20',
  danger: 'bg-danger-tint text-danger border-danger/20',
  warning: 'bg-warning-tint text-warning border-warning/20',
  dark: 'bg-ink text-white border-ink',
}

export function Badge({ tone = 'neutral', icon: Icon, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium leading-4 ${TONES[tone]} ${className}`}>
      {Icon && <Icon size={12} strokeWidth={2.2} aria-hidden="true" />}
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  if (status === 'completed') return <Badge tone="success" icon={CircleCheck}>Completed</Badge>
  if (status === 'processing') return <Badge tone="warning" icon={LoaderCircle}>Processing</Badge>
  return <Badge tone="danger" icon={CircleX}>Failed</Badge>
}
