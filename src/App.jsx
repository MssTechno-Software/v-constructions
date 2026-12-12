import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { AppLayout } from './layouts/AppLayout'
import Overview from './pages/Overview'
import NewReport from './pages/NewReport'
import Reports from './pages/Reports'
import ReportDetail from './pages/ReportDetail'
import NotFound from './pages/NotFound'
import RouteError from './pages/RouteError'

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Overview /> },
      { path: 'reports', element: <Reports /> },
      { path: 'reports/new', element: <NewReport /> },
      { path: 'reports/:filename', element: <ReportDetail /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
