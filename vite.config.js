/* global process */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
  if (['VITE_OPENROUTER_API_KEY', 'VITE_RESEND_API_KEY', 'VITE_WEB3FORMS_KEY', 'VITE_DATABASE_URL', 'VITE_DATABASE_URL_DIRECT'].some(key => env[key])) {
    throw new Error('Remove private provider credentials from VITE_ build variables; configure server-only keys instead.')
  }
  const api = new URL(env.VITE_API_BASE_URL || 'https://portfolio-backend-dvn5.onrender.com')
  if (api.origin !== (env.VITE_API_BASE_URL || api.origin) || api.username || api.password || (api.protocol !== 'https:' && !(api.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(api.hostname)))) throw new Error('Invalid public API origin.')
  return {
  define: {
    'import.meta.env.VITE_REVIEW_PREVIEW': JSON.stringify(env.VITE_REVIEW_PREVIEW === 'true' || Boolean(env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== 'main') ? 'true' : 'false'),
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'exact-api-csp',
      writeBundle(options) {
        const source = fs.readFileSync('public/_headers', 'utf8')
        fs.writeFileSync(path.join(options.dir, '_headers'), source.replace('connect-src \'self\' https://portfolio-backend-dvn5.onrender.com', `connect-src 'self' ${api.origin}`))
      },
    },
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  }
})
