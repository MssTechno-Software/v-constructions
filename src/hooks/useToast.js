import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

/** toast.success(title, { description, action }) / toast.error(...) / toast.info(...) */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
