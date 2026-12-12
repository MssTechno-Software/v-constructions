import { Link, useLocation } from 'react-router'
import { ChevronRight, CloudUpload, Menu } from 'lucide-react'
import { Button } from '../ui/Button'
import { reportNumber } from '../../utils/format'

function crumbsFor(pathname) {
  if (pathname === '/') return [{ label: 'Overview' }]
  if (pathname === '/reports') return [{ label: 'Reports' }]
  if (pathname === '/reports/new') return [{ label: 'Reports', to: '/reports' }, { label: 'New site report' }]
  if (pathname.startsWith('/reports/')) {
    const file = decodeURIComponent(pathname.slice('/reports/'.length))
    return [{ label: 'Reports', to: '/reports' }, { label: reportNumber(file) }]
  }
  return [{ label: 'Not found' }]
}

export function Topbar({ onOpenMenu }) {
  const { pathname } = useLocation()
  const crumbs = crumbsFor(pathname)

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line/70 bg-white/75 px-4 backdrop-blur-xl backdrop-saturate-150 sm:px-6 lg:px-8">
      <button type="button" onClick={onOpenMenu} className="-ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-slate hover:bg-brand-tint lg:hidden" aria-label="Open navigation">
        <Menu size={20} />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5 text-sm">
          <li className="hidden shrink-0 text-muted sm:block">V Constructions</li>
          {crumbs.map((c, i) => (
            <li key={c.label} className={`flex min-w-0 items-center gap-1.5 ${i < crumbs.length - 1 ? 'hidden sm:flex' : ''}`}>
              <ChevronRight size={14} className="hidden shrink-0 text-faint sm:block" aria-hidden="true" />
              {c.to ? (
                <Link to={c.to} className="truncate text-muted transition-colors hover:text-brand-strong">{c.label}</Link>
              ) : (
                <span className="truncate font-medium text-text" aria-current="page">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {pathname !== '/reports/new' && pathname !== '/' && (
        <Button to="/reports/new" variant="primary" size="sm" icon={CloudUpload}>
          <span className="hidden sm:inline">New site report</span>
          <span className="sm:hidden">New</span>
        </Button>
      )}
    </header>
  )
}
