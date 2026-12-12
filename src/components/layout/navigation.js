import { CloudUpload, FileText, LayoutDashboard } from 'lucide-react'

// Navigation maps 1:1 to what the existing backend supports: upload, and review/download of reports.
export const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, match: (p) => p === '/' },
  { to: '/reports/new', label: 'New Site Report', icon: CloudUpload, match: (p) => p === '/reports/new' },
  { to: '/reports', label: 'Reports', icon: FileText, match: (p) => p === '/reports' || (p.startsWith('/reports/') && p !== '/reports/new') },
]
