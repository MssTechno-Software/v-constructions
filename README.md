# V Constructions — Frontend

React + Vite + Tailwind CSS interface for the V Constructions site reporting application.
It is a standalone frontend: it needs no locally running backend.

## Requirements

- Node.js 20.19+ or 22.12+

## Run

```bash
npm install
npm run dev                        # http://localhost:5173
```

### Production build

```bash
npm run build                      # output in dist/
npm run preview                    # serves dist/ on :4173
```

## Backend API (not yet integrated)

The backend is being developed separately. Until its API documentation and endpoints are
available, the app runs on **temporary mock data**:

- [`src/services/api.js`](src/services/api.js) is the only module the UI uses to reach the
  backend. Its functions (`uploadVideo`, `getReport`, `downloadServerPdf`, `jsonUrl`, `pdfUrl`)
  currently delegate to the mock.
- [`src/services/mock/`](src/services/mock/) holds the mock: one sample site report (JSON and
  PDF). Uploading a video simulates upload progress and processing, then produces a report
  with the sample's content. The sample report is listed under Reports on first visit.

To integrate the real API: implement the functions in `api.js` against the new endpoints
(keeping their names and return shapes), add any configuration such as the API base URL to
`.env.example`, then delete `src/services/mock/` and the `seedMockHistory()` call.

The Reports and Overview pages list the reports created or opened **in this browser** (kept in
`localStorage`, see `src/services/reportHistory.js`).

## Structure

```
src/
  components/   ui/ (Button, Badge, Panel, Alert, Skeleton, Toast, Lightbox…), layout/, report/, upload/
  hooks/        data loading, toasts, upload state, report history
  layouts/      AppLayout (sidebar, top bar, mobile drawer)
  pages/        Overview, NewReport, Reports, ReportDetail, NotFound, RouteError
  services/     api.js (all backend calls), mock/ (temporary mock data), reportHistory.js
  styles/       Tailwind theme tokens
  utils/        formatting helpers
```
