import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Sidebar } from '../components/layout/Sidebar'
import { Topbar } from '../components/layout/Topbar'
import { ToastProvider } from '../components/ui/ToastProvider'
import { UploadProvider } from '../components/upload/UploadProvider'

const COLLAPSE_KEY = 'vc.sidebar.collapsed'

export function AppLayout() {
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [menuOpen, setMenuOpen] = useState(false)
  const mainRef = useRef(null)

  useEffect(() => localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'), [collapsed])
  useEffect(() => {
    setMenuOpen(false)
    mainRef.current?.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <ToastProvider>
      <UploadProvider>
        <div className="flex h-dvh overflow-hidden print:block print:h-auto print:overflow-visible">
          <a href="#main" className="sr-only z-50 rounded bg-surface px-3 py-2 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>

          <div className="no-print hidden lg:flex">
            <Sidebar collapsed={collapsed} onToggleCollapsed={() => setCollapsed((c) => !c)} />
          </div>

          {menuOpen && (
            <div className="no-print fixed inset-0 z-40 lg:hidden">
              <div className="absolute inset-0 animate-fade bg-ink/55 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-hidden="true" />
              <div className="relative h-full w-72 animate-drawer shadow-overlay">
                <Sidebar mobile onClose={() => setMenuOpen(false)} />
              </div>
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col print:block">
            <Topbar onOpenMenu={() => setMenuOpen(true)} />
            <main id="main" ref={mainRef} className="min-h-0 flex-1 overflow-y-auto print:overflow-visible">
              <div key={pathname} className="mx-auto w-full max-w-[1280px] animate-enter px-4 py-7 sm:px-6 lg:px-10 lg:py-9 print:max-w-none print:p-0">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </UploadProvider>
    </ToastProvider>
  )
}
