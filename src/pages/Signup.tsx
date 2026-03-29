import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { roleConfig } from '../lib/authRoleConfig'
import { api } from '../lib/api'
import { clearAuth, setAuth } from '../lib/auth'
import type { Role } from '../lib/portal'

function parseRole(q: string | null): Role {
  if (q === 'staff' || q === 'admin' || q === 'guest') return q
  return 'guest'
}

export default function Signup() {
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const role = parseRole(searchParams.get('role'))

  const [firstName, setFirstName] = useState('James')
  const [lastName, setLastName] = useState('Richardson')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setEmail('')
    setPassword('')
    setConfirmPassword('')
  }, [role])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      clearAuth()
      const res = await api.register({
        firstName,
        lastName,
        email,
        password,
        phone: phone || undefined
      })
      setAuth(res.token, res.role, res.user)
      nav('/guest-dashboard', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout role={role} isLogin={false}>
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

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">First Name</label>
            <input
              type="text"
              placeholder="James"
              className="input-field"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">Last Name</label>
            <input
              type="text"
              placeholder="Richardson"
              className="input-field"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1.5">Email Address</label>
          <div className="relative">
            <input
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
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              className="input-field pl-10 pr-10"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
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

        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1.5">Confirm Password</label>
          <div className="relative">
            <input
              type="password"
              placeholder="••••••••"
              className="input-field pl-10"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
            <i className="fas fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1.5">Phone Number</label>
          <div className="relative">
            <input
              type="tel"
              placeholder="+1 234 567 8900"
              className="input-field pl-10"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
            />
            <i className="fas fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
          </div>
        </div>

        <input type="hidden" name="role" value={role} />

        <button type="submit" className="gold-btn w-full justify-center gap-2 mt-1" disabled={loading}>
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin" /> Please wait…
            </>
          ) : (
            <>
              <i className="fas fa-user-plus" /> Create My Account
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
              <Link
                key={r}
                to={`/login?role=${r}`}
                className="flex flex-col items-center py-2 rounded-lg transition-all hover:scale-105"
                style={{ background: `${c.color}10`, border: `1px solid ${c.color}20` }}
              >
                <i className={`fas ${c.icon} text-sm mb-1`} style={{ color: c.color }} />
                <span className="text-xs font-semibold capitalize" style={{ color: c.color }}>
                  {r === 'staff' ? 'Staff' : r.charAt(0).toUpperCase() + r.slice(1)}
                </span>
              </Link>
            )
          })}
        </div>
      </div>

      <p className="text-center text-sm text-gray-500 mt-5">
        Already have an account?{' '}
        <Link to={`/login?role=${role}`} className="font-semibold ml-1" style={{ color: '#C9A96E' }}>
          Sign In
        </Link>
      </p>
    </AuthLayout>
  )
}
