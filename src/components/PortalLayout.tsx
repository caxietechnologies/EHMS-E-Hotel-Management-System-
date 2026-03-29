import { Link, NavLink } from 'react-router-dom'
import type { Role } from '../lib/portal'
import { NAV, ROLE_LABELS, ROLE_USERS, withRole } from '../lib/portal'
import { clearAuth } from '../lib/auth'
import { useNavigate } from 'react-router-dom'
import { EliteFloatingChat } from './EliteFloatingChat'

type Props = {
  role: Role
  activeLabel: string
  title: string
  subtitle?: string
  children: React.ReactNode
  showEliteChat?: boolean
}

export function PortalLayout({ role, activeLabel, title, subtitle, children, showEliteChat = true }: Props) {
  const nav = useNavigate()
  const items = NAV[role]
  const user = ROLE_USERS[role]
  const roleTag = ROLE_LABELS[role]
  const roleColors: Record<Role, string> = { guest: '#C9A96E', staff: '#3B82F6', admin: '#7C3AED' }
  const roleGrad: Record<Role, string> = {
    guest: 'linear-gradient(135deg,#C9A96E,#A0783A)',
    staff: 'linear-gradient(135deg,#3B82F6,#1D4ED8)',
    admin: 'linear-gradient(135deg,#7C3AED,#5B21B6)'
  }

  function logout() {
    clearAuth()
    nav('/login', { replace: true })
  }

  const portals: [Role, string, string, string][] = [
    ['guest', '/guest-dashboard', 'fa-user', '#C9A96E'],
    ['staff', '/frontdesk', 'fa-concierge-bell', '#60A5FA'],
    ['admin', '/admin', 'fa-chart-line', '#A78BFA']
  ]

  return (
    <div className="flex">
      <div className={`sidebar role-${role}`} id="sidebar">
        <div className="p-5 border-b" style={{ borderColor: 'rgba(255,255,255,.08)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center flex-shrink-0">
              <i className="fas fa-crown text-white text-sm" />
            </div>
            <div>
              <h1 className="font-display text-white font-bold text-lg leading-none">Elite BOT</h1>
              <p className="text-xs mt-0.5" style={{ color: '#C9A96E' }}>
                {roleTag}
              </p>
            </div>
          </div>
        </div>

        <div className="px-4 pt-4">
          <div className="flex items-center gap-3 p-3 rounded-xl mb-2" style={{ background: 'rgba(255,255,255,.06)' }}>
            <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {user.initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,.4)' }}>
                {user.title}
              </p>
            </div>
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest px-2 mt-3 mb-1" style={{ color: 'rgba(255,255,255,.25)' }}>
            Menu
          </p>
        </div>

        <nav className="flex-1 px-2 pb-4 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.href + item.label}
              to={withRole(item.href, role)}
              end
              className={() => `nav-item ${activeLabel === item.label ? 'active' : ''}`}
            >
              <i className={`fas ${item.icon} w-5 text-center text-sm`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-4 pb-5 border-t pt-4" style={{ borderColor: 'rgba(255,255,255,.08)' }}>
          <div className="mb-2">
            <p className="text-xs font-semibold uppercase tracking-widest px-2 mb-2" style={{ color: 'rgba(255,255,255,.25)' }}>
              Switch Portal
            </p>
            <div className="grid grid-cols-3 gap-1">
              {portals.map(([r, href, ico, col]) => (
                <Link
                  key={r}
                  to={withRole(href, r)}
                  title={r}
                  className="flex flex-col items-center py-2 rounded-lg transition-all hover:scale-105"
                  style={{
                    background: `${col}15`,
                    boxShadow: role === r ? `0 0 0 1px ${col}` : undefined
                  }}
                >
                  <i className={`fas ${ico} text-xs`} style={{ color: col }} />
                  <span className="text-xs mt-1 capitalize" style={{ color: col }}>
                    {r}
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <button type="button" onClick={logout} className="nav-item mt-1 w-full text-left" style={{ color: 'rgba(255,255,255,.4)' }}>
            <i className="fas fa-sign-out-alt w-5 text-center text-sm" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="main-content w-full">
        <div
          className="sticky top-0 z-50 bg-white/96 backdrop-blur-sm border-b px-8 py-4 flex items-center justify-between"
          style={{ borderColor: 'rgba(201,169,110,.18)' }}
        >
          <div>
            <h2 className="font-display text-xl font-bold">{title}</h2>
            {subtitle ? <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p> : null}
          </div>
          <div className="flex items-center gap-4">
            <span
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold capitalize"
              style={{ background: roleColors[role] + '15', color: roleColors[role] }}
            >
              <i className="fas fa-circle text-xs" style={{ fontSize: 6 }} />
              {role} portal
            </span>
            <div className="relative cursor-pointer">
              <i className="fas fa-bell text-gray-400 text-lg" />
              <span className="notification-badge">3</span>
            </div>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer"
              style={{ background: roleGrad[role] }}
            >
              {user.initials}
            </div>
          </div>
        </div>

        {children}
      </div>

      {showEliteChat ? <EliteFloatingChat /> : null}
    </div>
  )
}
