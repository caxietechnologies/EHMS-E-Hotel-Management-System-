import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { roleConfig } from '../lib/authRoleConfig'
import { api } from '../lib/api'
import { clearAuth, setAuth } from '../lib/auth'
import { defaultPathForRole } from '../lib/portal'
import type { Role } from '../lib/portal'

function parseRole(q: string | null): Role {
  if (q === 'staff' || q === 'admin' || q === 'guest') return q
  return 'guest'
}

export default function Login() {
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const loc = useLocation() as { state?: { from?: string } }
  const from = useMemo(() => loc.state?.from, [loc.state])

  const role = parseRole(searchParams.get('role'))
  const cfg = roleConfig[role]

  const [email, setEmail] = useState(roleConfig.guest.demo)
  const [password, setPassword] = useState('guest123')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setEmail(cfg.demo)
    setPassword(cfg.demoPass)
  }, [role, cfg.demo, cfg.demoPass])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      clearAuth()
      const res = await api.login(email, password)
      setAuth(res.token, res.role, res.user)
      const dest = from && from !== '/login' && from !== '/signup' ? from : defaultPathForRole(res.role)
      nav(dest, { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  async function quickDemo(r: Role) {
    const c = roleConfig[r]
    setError(null)
    setLoading(true)
    try {
      clearAuth()
      const res = await api.login(c.demo, c.demoPass)
      setAuth(res.token, res.role, res.user)
      nav(defaultPathForRole(res.role), { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout role={role} isLogin>
      {error ? (
        <div
          className="mb-4 px-4 py-3 rounded-xl text-sm font-medium"
          style={{
            background: 'rgba(239,68,68,.08)',
            border: '1px solid rgba(239,68,68,.25)',
            color: '#DC2626'
          }}
        >
          {error}
        </div>
      ) : null}

      <form id="authForm" className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1.5">Email Address</label>
          <div className="relative">
            <input
              name="email"
              type="email"
              placeholder="your@email.com"
              className="input-field pl-10"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <i className="fas fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1.5">Password</label>
          <div className="relative">
            <input
              name="password"
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              className="input-field pl-10 pr-10"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <i className="fas fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="rounded" />
            <span className="text-sm text-gray-600">Remember me</span>
          </label>
          <a href="#" className="text-sm font-medium" style={{ color: '#C9A96E' }} onClick={(e) => e.preventDefault()}>
            Forgot password?
          </a>
        </div>

        <input type="hidden" name="role" value={role} />

        <button type="submit" id="submitBtn" className="gold-btn w-full justify-center gap-2 mt-1" disabled={loading}>
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin" /> Please wait…
            </>
          ) : (
            <>
              <i className="fas fa-sign-in-alt" /> Sign In to Elite BOT
            </>
          )}
        </button>
      </form>

      <div className="mt-6 p-4 rounded-xl" style={{ background: 'rgba(201,169,110,.07)', border: '1px solid rgba(201,169,110,.18)' }}>
        <p className="text-xs font-bold text-center mb-3 text-gray-600">⚡ Quick Demo Access</p>
        <div className="grid grid-cols-3 gap-2">
          {(['guest', 'staff', 'admin'] as Role[]).map((r) => {
            const c = roleConfig[r]
            return (
              <button
                key={r}
                type="button"
                onClick={() => void quickDemo(r)}
                disabled={loading}
                className="flex flex-col items-center py-2 rounded-lg transition-all hover:scale-105 disabled:opacity-50"
                style={{ background: `${c.color}10`, border: `1px solid ${c.color}20` }}
              >
                <i className={`fas ${c.icon === 'fa-user' ? 'fa-user' : c.icon} text-sm mb-1`} style={{ color: c.color }} />
                <span className="text-xs font-semibold capitalize" style={{ color: c.color }}>
                  {r === 'staff' ? 'Staff' : r.charAt(0).toUpperCase() + r.slice(1)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="text-center text-sm text-gray-500 mt-5">
        Don&apos;t have an account?{' '}
        <Link to={`/signup?role=${role}`} className="font-semibold ml-1" style={{ color: '#C9A96E' }}>
          Sign Up
        </Link>
      </p>
    </AuthLayout>
  )
}
