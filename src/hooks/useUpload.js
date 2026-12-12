import { createContext, useContext } from 'react'

export const UploadContext = createContext(null)

/** Shared upload/processing state, kept at app level so navigation does not interrupt it. */
export function useUpload() {
  const ctx = useContext(UploadContext)
  if (!ctx) throw new Error('useUpload must be used inside <UploadProvider>')
  return ctx
}
