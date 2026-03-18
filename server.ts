// ─────────────────────────────────────────────────────────────────────────────
//  Elite BOT  –  Node.js Local Server  (no Cloudflare / wrangler required)
//  Run:  node server.js
//  Then open:  http://localhost:3000
// ─────────────────────────────────────────────────────────────────────────────
import { serve } from '@hono/node-server'
import { Hono }  from 'hono'
import { cors }  from 'hono/cors'

// ── Import all page handlers ──────────────────────────────────────────────────
import { landingPage }        from './src/routes/landing'
import { authPage, logoutHandler } from './src/routes/auth'
import { guestDashboard }     from './src/routes/guest'
import { frontdeskDashboard } from './src/routes/frontdesk'
import { adminDashboard }     from './src/routes/admin'
import { roomsPage }          from './src/routes/rooms'
import { bookingPage }        from './src/routes/booking'
import { housekeepingPage }   from './src/routes/housekeeping'
import { chatPage }           from './src/routes/chat'
import { apiRoutes }          from './src/routes/api'

const app = new Hono()

// ── CORS for API ──────────────────────────────────────────────────────────────
app.use('/api/*', cors())

// ── Public routes ─────────────────────────────────────────────────────────────
app.get('/',        landingPage)
app.get('/login',   authPage)
app.get('/signup',  authPage)
app.get('/logout',  logoutHandler)

// ── Role-specific dashboards ──────────────────────────────────────────────────
app.get('/guest-dashboard', guestDashboard)
app.get('/frontdesk',       frontdeskDashboard)
app.get('/admin',           adminDashboard)

// ── Shared pages (role via ?role= query param) ────────────────────────────────
app.get('/rooms',        roomsPage)
app.get('/booking',      bookingPage)
app.get('/housekeeping', housekeepingPage)
app.get('/chat',         chatPage)

// ── API routes ────────────────────────────────────────────────────────────────
app.route('/api', apiRoutes)

// ── Start server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000

serve({ fetch: app.fetch, port: Number(PORT) }, (info) => {
  console.log('\n╔══════════════════════════════════════════════════╗')
  console.log('║         Elite BOT  –  Running Locally            ║')
  console.log('╠══════════════════════════════════════════════════╣')
  console.log(`║  URL   : http://localhost:${info.port}                  ║`)
  console.log('║                                                  ║')
  console.log('║  Portals:                                        ║')
  console.log(`║  Guest  → http://localhost:${info.port}/login?role=guest ║`)
  console.log(`║  Staff  → http://localhost:${info.port}/login?role=staff ║`)
  console.log(`║  Admin  → http://localhost:${info.port}/login?role=admin ║`)
  console.log('║                                                  ║')
  console.log('║  Demo credentials:                               ║')
  console.log('║  guest@elite.com  / guest123                     ║')
  console.log('║  staff@elite.com  / staff123                     ║')
  console.log('║  admin@elite.com  / admin123                     ║')
  console.log('╚══════════════════════════════════════════════════╝\n')
})
