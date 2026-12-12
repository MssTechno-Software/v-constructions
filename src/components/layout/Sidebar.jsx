import { Link, useLocation } from 'react-router'
import { LoaderCircle, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navigation'
import { useUpload } from '../../hooks/useUpload'
import { useElapsed } from '../../hooks/useElapsed'
import { formatClock, originalVideoName } from '../../utils/format'

function ActiveJob({ collapsed }) {
  const upload = useUpload()
  const elapsed = useElapsed(upload.startedAt, upload.busy)
  if (!upload.busy) return null
  const label = upload.phase === 'uploading' ? 'Uploading' : 'Processing'
  return (
    <Link
      to="/reports/new"
      title={`${label} ${originalVideoName(upload.file?.name)}`}
      className={`mx-3 mb-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 transition-colors hover:border-brand-soft/40 hover:bg-white/10 ${collapsed ? 'justify-center px-0' : ''}`}
    >
      <LoaderCircle size={16} className="shrink-0 animate-spin text-brand-soft" aria-hidden="true" />
      {!collapsed && (
        <div className="min-w-0 text-xs leading-tight">
          <p className="font-medium text-white">{label} · <span className="tabular">{formatClock(elapsed)}</span></p>
          <p className="mt-0.5 truncate text-white/55">{originalVideoName(upload.file?.name)}</p>
        </div>
      )}
    </Link>
  )
}

export function Sidebar({ collapsed, onToggleCollapsed, mobile = false, onClose }) {
  const { pathname } = useLocation()
  const narrow = collapsed && !mobile

  return (
    <aside
      className={`relative flex h-full flex-col overflow-hidden bg-ink bg-[radial-gradient(120%_60%_at_0%_0%,rgb(75_91_220/0.28),transparent_60%),linear-gradient(180deg,#171e44,#11163a)] text-white transition-[width] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${mobile ? 'w-72' : narrow ? 'w-[76px]' : 'w-64'}`}
      aria-label="Main navigation"
    >
      <div className={`flex h-16 shrink-0 items-center border-b border-white/[0.07] ${narrow ? 'justify-center px-2' : 'justify-between px-5'}`}>
        <Link to="/" className="rounded-md" aria-label="V Constructions — Overview">
          <Logo collapsed={narrow} />
        </Link>
        {mobile && (
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white" aria-label="Close navigation">
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {!narrow && <p className="nav-label px-3 pb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">Operations</p>}
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, match }) => {
            const active = match(pathname)
            return (
              <li key={to}>
                <Link
                  to={to}
                  title={narrow ? label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex h-11 items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200 ${narrow ? 'justify-center' : 'px-3'} ${
                    active
                      ? 'bg-gradient-to-r from-brand/90 to-brand/60 text-white shadow-[0_8px_20px_-10px_rgb(75_91_220/0.9)] ring-1 ring-white/10'
                      : 'text-white/65 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                                    <Icon size={18} strokeWidth={1.8} className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${active ? 'text-white' : 'text-white/55 group-hover:text-white/85'}`} aria-hidden="true" />
                  {!narrow && <span className="nav-label truncate">{label}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <ActiveJob collapsed={narrow} />

      {!mobile && (
        <div className="border-t border-white/[0.07] p-3">
          <button
            type="button"
            onClick={onToggleCollapsed}
            className={`flex h-10 w-full items-center gap-3 rounded-xl text-sm text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white ${narrow ? 'justify-center' : 'px-3'}`}
            aria-label={narrow ? 'Expand sidebar' : 'Collapse sidebar'}
            title={narrow ? 'Expand sidebar' : undefined}
          >
            {narrow ? <PanelLeftOpen size={18} strokeWidth={1.8} /> : <PanelLeftClose size={18} strokeWidth={1.8} />}
            {!narrow && <span className="nav-label">Collapse</span>}
          </button>
        </div>
      )}
    </aside>
  )
}
