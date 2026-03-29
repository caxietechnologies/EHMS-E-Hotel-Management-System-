// ─────────────────────────────────────────────────────────────────────────────
//  Elite BOT  –  API + optional production static (Vite dist from repo root)
//  Dev:   npm run dev  (from src/backend) — API only at / unless dist/ exists
//  Prod:  npm run build (repo root) then npm start — serves dist/ + /api
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, existsSync, statSync } from 'node:fs'
import { dirname, extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

import { apiRoutes } from './src/routes/api'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** Repo-root `dist/` when server runs from `src/backend/server.ts` */
const DIST_DIR = normalize(join(__dirname, '../../dist'))

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json'
}

function hasProductionFrontend(): boolean {
  try {
    return existsSync(join(DIST_DIR, 'index.html'))
  } catch {
    return false
  }
}

/**
 * Resolve a URL path to a file under dist, or indicate SPA fallback.
 * Returns null only for invalid / traversal paths.
 */
function resolveDistFile(pathname: string): { kind: 'file'; path: string } | { kind: 'spa' } | null {
  const rel = pathname === '/' || pathname === '' ? 'index.html' : pathname.replace(/^\/+/, '')
  if (!rel || rel.includes('..')) return null
  const abs = normalize(join(DIST_DIR, rel))
  if (!abs.startsWith(DIST_DIR)) return null
  if (existsSync(abs) && statSync(abs).isFile()) return { kind: 'file', path: abs }
  return { kind: 'spa' }
}

const app = new Hono()

app.use('/api/*', cors())
app.route('/api', apiRoutes)

if (hasProductionFrontend()) {
  app.get('*', (c) => {
    const path = new URL(c.req.url).pathname
    if (path.startsWith('/api')) return c.notFound()

    const resolved = resolveDistFile(path)
    if (resolved === null) return c.notFound()

    if (resolved.kind === 'spa') {
      const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf-8')
      return c.html(html)
    }

    const buf = readFileSync(resolved.path)
    const ext = extname(resolved.path).toLowerCase()
    const type = MIME[ext] || 'application/octet-stream'
    return c.body(buf, 200, { 'Content-Type': type })
  })
} else {
  app.get('/', (c) =>
    c.json({
      ok: true,
      service: 'elite-bot-backend',
      apiBase: '/api',
      hint: 'Run `npm run build` at the repo root to serve the React app from this process.'
    })
  )
}

const PORT = process.env.PORT || 3001

serve({ fetch: app.fetch, port: Number(PORT) }, (info) => {
  const spa = hasProductionFrontend()
  const mode = spa ? 'API + static (dist/)' : 'API only'
  console.log('\n╔══════════════════════════════════════════════════╗')
  console.log('║         Elite BOT  –  Backend Running            ║')
  console.log('╠══════════════════════════════════════════════════╣')
  console.log('║  Mode  : ' + mode)
  console.log(`║  URL   : http://localhost:${info.port}`)
  console.log(`║  API   : http://localhost:${info.port}/api`)
  if (spa) console.log('║  UI    : same origin (Vite dist / React SPA)')
  console.log('╚══════════════════════════════════════════════════╝\n')
})
