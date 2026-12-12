import { useRouteError } from 'react-router'
import { LogoMark } from '../components/layout/Logo'

/** Last-resort screen for unexpected rendering errors. */
export default function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 text-center shadow-card">
        <LogoMark solid size={40} className="mx-auto" />
        <h1 className="mt-5 text-lg font-semibold text-text">Something went wrong</h1>
        <p className="mt-1.5 text-sm leading-6 text-muted">An unexpected error occurred while displaying this page.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={() => window.location.reload()} className="h-9 rounded-md bg-ink px-4 text-sm font-medium text-white hover:bg-ink-soft">Reload</button>
          <a href="/" className="flex h-9 items-center rounded-md border border-line px-4 text-sm font-medium text-text hover:bg-canvas">Go to overview</a>
        </div>
      </div>
    </div>
  )
}
