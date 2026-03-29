import { Link } from 'react-router-dom'
import { roleConfig } from '../lib/authRoleConfig'
import type { Role } from '../lib/portal'

const highlights: [string, string][] = [
  ['🏆', 'Award-winning luxury experience'],
  ['🤖', 'AI-powered 24/7 concierge service'],
  ['⚡', 'Instant bookings & confirmations'],
  ['💎', 'Premium rooms & exclusive amenities']
]

type Props = {
  role: Role
  isLogin: boolean
  children: React.ReactNode
}

export function AuthLayout({ role, isLogin, children }: Props) {
  const cfg = roleConfig[role]

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div
        className="hidden md:flex flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#111 0%,#1e1e1e 60%,#2d1f0e 100%)' }}
      >
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 70%,rgba(201,169,110,.18) 0%,transparent 60%)' }} />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
            <i className="fas fa-crown text-white text-sm" />
          </div>
          <span className="font-display text-white font-bold text-xl">Elite BOT</span>
        </Link>

        <div className="relative z-10">
          <div className="w-14 h-1 mb-6 rounded" style={{ background: 'linear-gradient(90deg,#C9A96E,transparent)' }} />
          <h2 className="font-display text-4xl font-bold text-white leading-tight mb-4">
            Experience
            <br />
            Luxury Like
            <br />
            <span style={{ color: '#C9A96E' }}>Never Before</span>
          </h2>
          <p className="mb-8 text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,.5)' }}>
            Elite BOT transforms hotel management with intelligent technology and warm, personalized hospitality.
          </p>
          <div className="space-y-3">
            {highlights.map(([ic, tx]) => (
              <div key={tx} className="flex items-center gap-3">
                <span className="text-lg">{ic}</span>
                <span className="text-sm" style={{ color: 'rgba(255,255,255,.65)' }}>
                  {tx}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex gap-3 flex-wrap">
          {(['guest', 'staff', 'admin'] as Role[]).map((r) => (
            <Link
              key={r}
              to={`/${isLogin ? 'login' : 'signup'}?role=${r}`}
              className="px-4 py-2 rounded-full text-xs font-semibold transition-all border"
              style={{
                background: r === role ? `${roleConfig[r].color}25` : 'transparent',
                color: roleConfig[r].color,
                borderColor: `${roleConfig[r].color}40`
              }}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center p-8 md:p-14" style={{ background: 'var(--cream)' }}>
        <div className="w-full max-w-md animate-fade-in">
          <Link to="/" className="flex md:hidden items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl gold-gradient flex items-center justify-center">
              <i className="fas fa-crown text-white text-xs" />
            </div>
            <span className="font-display text-xl font-bold" style={{ color: 'var(--charcoal)' }}>
              Elite BOT
            </span>
          </Link>

          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5"
            style={{ background: `${cfg.color}12`, border: `1px solid ${cfg.color}30` }}
          >
            <i className={`fas ${cfg.icon} text-xs`} style={{ color: cfg.color }} />
            <span className="text-xs font-bold" style={{ color: cfg.color }}>
              {cfg.label} Portal
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold mb-1.5" style={{ color: 'var(--charcoal)' }}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            {isLogin ? 'Sign in to your Elite BOT portal' : 'Join us for an extraordinary experience'}
          </p>

          {children}
        </div>
      </div>
    </div>
  )
}
