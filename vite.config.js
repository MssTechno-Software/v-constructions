import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The backend API (Cloud Run) does not send CORS headers, so the browser cannot call it
// directly from another origin. The dev and preview servers forward the API routes to it,
// so the browser sees a single origin. Set VITE_API_TARGET in .env to point elsewhere.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_TARGET || 'https://v-construction-pr.cloud.run'
  // Video processing runs inside the upload request and can take several minutes.
  const route = { target, changeOrigin: true, secure: true, timeout: 0, proxyTimeout: 0 }
  const proxy = {
    '/upload': route,
    '/download_report': route,
    '/download_pdf': route,
  }
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  }
})
