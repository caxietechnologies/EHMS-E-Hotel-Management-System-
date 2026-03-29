import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Landing from './pages/Landing'
import ApiHealth from './pages/ApiHealth'
import Login from './pages/Login'
import Signup from './pages/Signup'
import GuestDashboard from './pages/GuestDashboard'
import Frontdesk from './pages/Frontdesk'
import Rooms from './pages/Rooms'
import Bookings from './pages/Bookings'
import Housekeeping from './pages/Housekeeping'
import Chat from './pages/Chat'
import Admin from './pages/Admin'
import { getRole, isAuthed } from './lib/auth'
import { defaultPathForRole } from './lib/portal'
import type { Role } from './lib/portal'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const loc = useLocation()
  if (!isAuthed()) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return children
}

/** JWT role must be one of `allowed` (e.g. admin-only routes). */
function RequireRole({ allowed, children }: { allowed: Role[]; children: React.ReactNode }) {
  const r = getRole()
  if (!r || !allowed.includes(r)) {
    return <Navigate to={r ? defaultPathForRole(r) : '/login'} replace />
  }
  return children
}

function DashboardRedirect() {
  const r = getRole()
  if (!r) return <Navigate to="/login" replace />
  return <Navigate to={defaultPathForRole(r)} replace />
}

export default function App() {
  const loc = useLocation()
  const hideHeader = loc.pathname === '/' || loc.pathname === '/login' || loc.pathname === '/signup'

  return (
    <div className="app-shell">
      {!hideHeader ? (
        <header className="app-header luxury-card">
          <div className="app-brand">
            <div className="brand-icon gold-gradient">
              <i className="fas fa-crown text-white text-sm" aria-hidden />
            </div>
            <div>
              <Link to="/" className="font-display text-xl font-bold leading-tight block" style={{ color: 'var(--charcoal)' }}>
                Elite BOT
              </Link>
              <div className="text-xs mt-0.5" style={{ color: 'var(--gold)' }}>
                Premium Hotel
              </div>
            </div>
          </div>
          <nav className="app-nav" aria-label="Main">
            <Link className="pill" to="/">
              Home
            </Link>
            <Link className="pill" to="/login">
              Login
            </Link>
            <Link className="pill" to="/guest-dashboard">
              Guest hub
            </Link>
            <Link className="pill" to="/frontdesk">
              Front desk
            </Link>
            <Link className="pill" to="/rooms">
              Rooms
            </Link>
            <Link className="pill" to="/booking">
              Bookings
            </Link>
            <Link className="pill" to="/housekeeping">
              Housekeeping
            </Link>
            <Link className="pill" to="/chat">
              Chat
            </Link>
            <Link className="pill" to="/admin">
              Admin
            </Link>
            <Link className="pill" to="/api-health">
              API health
            </Link>
          </nav>
        </header>
      ) : null}

      <div className={hideHeader ? '' : 'app-inner'}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/api-health" element={<ApiHealth />} />
          <Route path="/dashboard" element={<DashboardRedirect />} />

          <Route
            path="/guest-dashboard"
            element={
              <RequireAuth>
                <GuestDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/frontdesk"
            element={
              <RequireAuth>
                <Frontdesk />
              </RequireAuth>
            }
          />
          <Route
            path="/rooms"
            element={
              <RequireAuth>
                <Rooms />
              </RequireAuth>
            }
          />
          <Route
            path="/booking"
            element={
              <RequireAuth>
                <Bookings />
              </RequireAuth>
            }
          />
          <Route
            path="/housekeeping"
            element={
              <RequireAuth>
                <Housekeeping />
              </RequireAuth>
            }
          />
          <Route
            path="/chat"
            element={
              <RequireAuth>
                <Chat />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <RequireRole allowed={['admin']}>
                  <Admin />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}
