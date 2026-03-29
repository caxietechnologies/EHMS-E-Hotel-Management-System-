import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout'
import { withRole } from '../lib/portal'
import { api } from '../lib/api'

const statCards = [
  { label: 'Nights Remaining', value: '2', icon: 'fa-moon', color: '#C9A96E', sub: 'Check-out Mar 14' },
  { label: 'Room Service', value: '3', icon: 'fa-utensils', color: '#10B981', sub: 'Orders this stay' },
  { label: 'Total Spend', value: '$720', icon: 'fa-credit-card', color: '#3B82F6', sub: 'Current booking' },
  { label: 'Loyalty Points', value: '2,840', icon: 'fa-star', color: '#F59E0B', sub: '+120 this stay' }
]

const bookings = [
  { id: 'ELT-A8X2K', room: 'Deluxe Room 201', dates: 'Mar 10 – Mar 14, 2026', nights: 4, amount: '$1,000', status: 'checked-in', type: 'Deluxe' },
  { id: 'ELT-B3Y7M', room: 'Suite 301', dates: 'Apr 2 – Apr 5, 2026', nights: 3, amount: '$1,350', status: 'confirmed', type: 'Suite' },
  { id: 'ELT-C9Z4N', room: 'Presidential Suite', dates: 'May 15 – May 20, 2026', nights: 5, amount: '$4,500', status: 'pending', type: 'Presidential' }
]

const services = [
  { type: 'Room Service', desc: 'Dinner for 2 — Steak & Wine', time: 'Today 18:30', status: 'pending', icon: '🍽' },
  { type: 'Housekeeping', desc: 'Extra pillows & towels', time: 'Today 14:00', status: 'completed', icon: '🛎' },
  { type: 'Spa Appointment', desc: 'Full body massage — 60 min', time: 'Mar 11 10:00', status: 'confirmed', icon: '💆' }
]

const quickActions = [
  { icon: 'fa-utensils', label: 'Room Service', color: '#F59E0B' },
  { icon: 'fa-broom', label: 'Housekeeping', color: '#10B981' },
  { icon: 'fa-car', label: 'Airport Pickup', color: '#3B82F6' },
  { icon: 'fa-spa', label: 'Spa Booking', color: '#8B5CF6' },
  { icon: 'fa-comments', label: 'Chat Support', color: '#C9A96E' },
  { icon: 'fa-bed', label: 'Book Room', color: '#EF4444' }
]

const roomMeta = [
  { label: 'Room Type', value: 'Deluxe Sea View' },
  { label: 'Floor', value: '2nd Floor, Ocean Wing' },
  { label: 'Size', value: '45 m² / 484 sq ft' },
  { label: 'Bed Type', value: 'King Size Bed' }
]

const amenTags = ['WiFi', 'TV', 'Balcony', 'Mini Bar', 'Sea View', 'AC']

const notifications = [
  { icon: '🛎', text: 'Room service order confirmed for 18:30', time: '5 min ago', unread: true },
  { icon: '✅', text: 'Check-in completed for Room 201', time: '2 hrs ago', unread: true },
  { icon: '🎉', text: 'Welcome gift sent to your room!', time: '3 hrs ago', unread: false }
]

const serviceOpts = [
  { icon: '🍽', label: 'Room Service' },
  { icon: '🛎', label: 'Housekeeping' },
  { icon: '💆', label: 'Spa & Wellness' },
  { icon: '✈', label: 'Airport Pickup' },
  { icon: '🚗', label: 'Car Service' },
  { icon: '🌹', label: 'Special Request' }
]

export default function GuestDashboard() {
  const role = 'guest' as const
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [desc, setDesc] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3200)
  }, [])

  async function submitService() {
    setSubmitting(true)
    try {
      await api.postServiceRequest({
        guestName: 'James Richardson',
        room: '201',
        type: selectedType || 'Room Service',
        description: desc || 'General service request',
        scheduledTime: 'ASAP',
        priority: 'normal'
      })
      showToast('Service request submitted successfully!')
      setModalOpen(false)
      setDesc('')
    } catch {
      showToast('Failed to submit request.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PortalLayout role={role} activeLabel="My Dashboard" title="My Dashboard" subtitle="Welcome back, James! 👋">
      <div className="p-8">
        <div className="rounded-2xl p-6 mb-8 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #2C2C2C 0%, #3d2b1f 100%)' }}>
          <div className="absolute right-0 top-0 bottom-0 w-48 opacity-10" style={{ background: 'radial-gradient(circle, #C9A96E, transparent)' }} />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#C9A96E' }}>
                Current Stay
              </p>
              <h3 className="font-display text-2xl font-bold text-white mb-1">Deluxe Sea View Room 201</h3>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Check-in: Mar 10 → Check-out: Mar 14, 2026 · 4 nights
              </p>
              <div className="flex gap-3 mt-3">
                <span className="badge status-confirmed text-xs">✓ Confirmed</span>
                <span className="badge text-xs" style={{ background: 'rgba(201,169,110,0.2)', color: '#C9A96E' }}>
                  Floor 2 · Ocean Wing
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setModalOpen(true)} className="gold-btn text-sm gap-2 flex items-center">
                <i className="fas fa-concierge-bell" /> Request Service
              </button>
              <Link
                to={withRole('/chat', role)}
                className="dark-btn text-sm flex items-center gap-2"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                <i className="fas fa-comments text-white" /> <span className="text-white">Chat</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${s.color}15` }}>
                  <i className={`fas ${s.icon} text-sm`} style={{ color: s.color }} />
                </div>
              </div>
              <p className="text-2xl font-bold mb-0.5" style={{ color: 'var(--charcoal)' }}>
                {s.value}
              </p>
              <p className="text-xs font-semibold text-gray-500">{s.label}</p>
              <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">My Reservations</h3>
                <Link to={withRole('/booking', role)} className="text-sm font-medium" style={{ color: '#C9A96E' }}>
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-gray-50"
                    style={{ border: '1px solid #F3F4F6' }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{
                        background: b.type === 'Suite' || b.type === 'Presidential' ? 'rgba(201,169,110,0.15)' : 'rgba(59,130,246,0.1)'
                      }}
                    >
                      {b.type === 'Presidential' ? '👑' : b.type === 'Suite' ? '⭐' : '🛏'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm">{b.room}</p>
                        <span
                          className={`badge text-xs ${
                            b.status === 'checked-in' ? 'status-checked-in' : b.status === 'confirmed' ? 'status-confirmed' : 'status-pending'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {b.dates} · {b.nights} nights · Ref: {b.id}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-sm">{b.amount}</p>
                      <button type="button" className="text-xs mt-1" style={{ color: '#C9A96E' }} onClick={() => showToast(`Booking ref: ${b.id}`)}>
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6 mt-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Service Requests</h3>
                <button type="button" onClick={() => setModalOpen(true)} className="gold-btn text-xs px-3 py-1.5">
                  + New Request
                </button>
              </div>
              <div className="space-y-3">
                {services.map((s) => (
                  <div key={s.type + s.time} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F9FAFB' }}>
                    <span className="text-xl">{s.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{s.type}</p>
                        <span
                          className={`badge text-xs ${
                            s.status === 'completed' ? 'status-confirmed' : s.status === 'confirmed' ? 'status-checked-in' : 'status-pending'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {s.desc} · {s.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => {
                      if (a.label === 'Chat Support') window.location.assign(withRole('/chat', role))
                      else if (a.label === 'Book Room') window.location.assign(withRole('/rooms', role))
                      else setModalOpen(true)
                    }}
                    className="p-3 rounded-xl text-center transition-all hover:scale-105 cursor-pointer border"
                    style={{ background: `${a.color}10`, borderColor: `${a.color}20` }}
                  >
                    <i className={`fas ${a.icon} mb-2 text-lg block`} style={{ color: a.color }} />
                    <span className="text-xs font-medium">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Room 201</h3>
              <div className="rounded-xl overflow-hidden mb-4 text-center py-8 text-5xl" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.1), rgba(201,169,110,0.15))' }}>
                🌊
              </div>
              <div className="space-y-2 text-sm">
                {roomMeta.map((d) => (
                  <div key={d.label} className="flex justify-between">
                    <span className="text-gray-500">{d.label}</span>
                    <span className="font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1 mt-3">
                {amenTags.map((a) => (
                  <span key={a} className="badge text-xs" style={{ background: 'rgba(201,169,110,0.1)', color: '#A0783A' }}>
                    {a}
                  </span>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Notifications</h3>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n.text} className={`flex gap-3 items-start ${n.unread ? '' : 'opacity-60'}`}>
                    <span className="text-lg">{n.icon}</span>
                    <div>
                      <p className="text-xs font-medium">{n.text}</p>
                      <p className="text-xs text-gray-400">{n.time}</p>
                    </div>
                    {n.unread ? <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: '#C9A96E' }} /> : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalOpen ? (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-xl font-bold">Request a Service</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl">
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {serviceOpts.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSelectedType(s.label)}
                  className="service-opt p-3 rounded-xl border text-center transition-all hover:scale-105"
                  style={{
                    borderColor: selectedType === s.label ? '#C9A96E' : '#E5E7EB',
                    background: selectedType === s.label ? 'rgba(201,169,110,0.1)' : 'white'
                  }}
                >
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <p className="text-xs font-medium">{s.label}</p>
                </button>
              ))}
            </div>

            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Please describe your request..."
              className="input-field mb-4"
              rows={3}
              style={{ resize: 'none' }}
            />

            <div className="grid grid-cols-2 gap-3">
              <input type="time" className="input-field" defaultValue="18:00" />
              <select className="input-field" defaultValue="ASAP">
                <option>ASAP</option>
                <option>Within 30 min</option>
                <option>Scheduled</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => void submitService()}
              disabled={submitting}
              className="gold-btn w-full mt-5 flex items-center justify-center gap-2"
            >
              <i className="fas fa-paper-plane" /> {submitting ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div
          className="fixed bottom-24 right-6 z-[100] px-4 py-2 rounded-xl text-sm text-white shadow-lg"
          style={{ background: 'linear-gradient(135deg,#2C2C2C,#1a1a1a)', border: '1px solid rgba(201,169,110,0.3)' }}
        >
          {toast}
        </div>
      ) : null}
    </PortalLayout>
  )
}
