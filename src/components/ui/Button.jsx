import { Link } from 'react-router'
import { LoaderCircle } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-brand text-white shadow-brand hover:bg-brand-strong hover:-translate-y-px active:translate-y-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent)]',
  accent: 'bg-accent text-white shadow-card hover:bg-accent-strong hover:-translate-y-px active:translate-y-0',
  forest: 'bg-forest text-white shadow-card hover:bg-forest-soft hover:-translate-y-px active:translate-y-0',
  secondary: 'bg-surface text-text border border-line shadow-card hover:border-brand/30 hover:bg-brand-tint/40 hover:text-brand-strong',
  ghost: 'text-slate hover:bg-brand-tint/70 hover:text-brand-strong',
  danger: 'bg-surface text-danger border border-line shadow-card hover:bg-danger-tint hover:border-danger/30',
  light: 'bg-white/10 text-white border border-white/15 hover:bg-white/20',
}
const SIZES = {
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-5 text-[15px] gap-2 rounded-xl',
  icon: 'h-9 w-9 justify-center rounded-lg',
}

/**
 * Renders a <button>, a router <Link> (to=) or an <a> (href=) with one visual language.
 * `loading` swaps the icon for a spinner and disables the button.
 */
export function Button({ variant = 'secondary', size = 'md', icon: Icon, iconRight: IconRight, loading = false, to, href, className = '', children, ...props }) {
  const cls = `inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[color,background-color,border-color,transform,box-shadow] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 ${VARIANTS[variant]} ${SIZES[size]} ${className}`
  const iconSize = size === 'lg' ? 18 : 16
  const LeadIcon = loading ? LoaderCircle : Icon
  const content = (
    <>
      {LeadIcon && <LeadIcon size={iconSize} strokeWidth={1.9} aria-hidden="true" className={`shrink-0 ${loading ? 'animate-spin' : ''}`} />}
      {children}
      {IconRight && !loading && (
        <IconRight size={iconSize} strokeWidth={1.9} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
      )}
    </>
  )
  const all = `group/btn ${cls}`
  if (to) return <Link to={to} className={all} {...props}>{content}</Link>
  if (href) return <a href={href} className={all} {...props}>{content}</a>
  return <button type="button" className={all} disabled={loading || props.disabled} aria-busy={loading || undefined} {...props}>{content}</button>
}
