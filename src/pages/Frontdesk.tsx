import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout'
import { withRole } from '../lib/portal'
import { api } from '../lib/api'

const stats = [
  { label: "Today's Check-ins", value: '8', icon: 'fa-sign-in-alt', color: '#10B981', sub: '3 pending arrival', change: '+2' },
  { label: "Today's Check-outs", value: '5', icon: 'fa-sign-out-alt', color: '#EF4444', sub: '2 checked out', change: '-' },
  { label: 'Rooms Occupied', value: '24', icon: 'fa-bed', color: '#3B82F6', sub: 'of 40 total rooms', change: '60%' },
  { label: 'Pending Requests', value: '6', icon: 'fa-bell', color: '#F59E0B', sub: '2 urgent', change: '!' }
]

const arrivals = [
  { name: 'Emma Thompson', room: '401', type: 'Presidential Suite', time: '14:00', nights: 4, amount: '$3,600' },
  { name: 'William Chen', room: '101', type: 'Standard Room', time: '15:30', nights: 3, amount: '$450' },
  { name: 'Isabella Brown', room: '203', type: 'Deluxe Room', time: '16:00', nights: 2, amount: '$500' },
  { name: 'Liam Wilson', room: '302', type: 'Suite', time: '18:00', nights: 5, amount: '$2,250' }
]

const departures = [
  { name: 'James Richardson', room: '201', type: 'Deluxe Room', time: '11:00', nights: 4, amount: '$1,000' },
  { name: 'Sofia Martinez', room: '301', type: 'Suite', time: '11:00', nights: 2, amount: '$900' },
  { name: 'Oliver Brown', room: '102', type: 'Standard Room', time: '10:30', nights: 2, amount: '$300' }
]

const roomMap = [
  { num: '101', status: 'available' },
  { num: '102', status: 'occupied' },
  { num: '103', status: 'available' },
  { num: '104', status: 'cleaning' },
  { num: '105', status: 'available' },
  { num: '201', status: 'occupied' },
  { num: '202', status: 'cleaning' },
  { num: '203', status: 'occupied' },
  { num: '204', status: 'available' },
  { num: '205', status: 'maintenance' },
  { num: '301', status: 'available' },
  { num: '302', status: 'maintenance' },
  { num: '303', status: 'available' },
  { num: '304', status: 'occupied' },
  { num: '305', status: 'available' },
  { num: '401', status: 'occupied' },
  { num: '402', status: 'available' },
  { num: '403', status: 'cleaning' }
]

const svcReq = [
  { guest: 'James Richardson', room: '201', type: 'Room Service', desc: 'Dinner for 2 — Steak & Lobster', time: '18:30', priority: 'high', status: 'pending' },
  { guest: 'Sofia Martinez', room: '301', type: 'Housekeeping', desc: 'Extra towels & pillows needed', time: '14:00', priority: 'medium', status: 'in-progress' },
  { guest: 'Oliver Brown', room: '102', type: 'Maintenance', desc: 'AC not cooling properly', time: 'ASAP', priority: 'urgent', status: 'pending' },
  { guest: 'Emma Thompson', room: '401', type: 'Concierge', desc: 'Restaurant reservation for 3 guests', time: '20:00', priority: 'low', status: 'confirmed' }
]

const hkProgress = [
  { label: 'Rooms to Clean', value: 8, color: '#F59E0B', total: 18 },
  { label: 'In Progress', value: 3, color: '#3B82F6', total: 18 },
  { label: 'Completed', value: 7, color: '#10B981', total: 18 }
]

const staffDuty = [
  { name: 'Maria Santos', role: 'Housekeeper', status: 'active', rooms: 3 },
  { name: 'David Kim', role: 'Bellhop', status: 'active', rooms: '-' },
  { name: 'Sarah Johnson', role: 'Concierge', status: 'active', rooms: '-' },
  { name: 'Tom Williams', role: 'Maintenance', status: 'busy', rooms: 1 }
]

function roomDot(status: string) {
  if (status === 'available') return '#10B981'
  if (status === 'occupied') return '#EF4444'
  if (status === 'cleaning') return '#F59E0B'
  return '#8B5CF6'
}

export default function Frontdesk() {
  const role = 'staff' as const
  const [tab, setTab] = useState<'arrivals' | 'departures'>('arrivals')
  const [checkinOpen, setCheckinOpen] = useState(false)
  const [checkinGuest, setCheckinGuest] = useState({ name: '', room: '' })
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    api.stats().catch(() => {})
  }, [])

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  return (
    <PortalLayout role={role} activeLabel="Front Desk" title="Front Desk" subtitle="Monday, March 10, 2026">
      <div className="p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="stat-card relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-6 translate-x-6" style={{ background: `${s.color}08` }} />
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${s.color}15` }}>
                  <i className={`fas ${s.icon} text-sm`} style={{ color: s.color }} />
                </div>
                <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ background: `${s.color}15`, color: s.color }}>
                  {s.change}
                </span>
              </div>
              <p className="text-2xl font-bold mb-0.5">{s.value}</p>
              <p className="text-xs font-semibold text-gray-500">{s.label}</p>
              <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-display text-lg font-bold">Today&apos;s Arrivals</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Expected check-ins for March 10</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" className={`tab-btn text-xs ${tab === 'arrivals' ? 'active' : ''}`} onClick={() => setTab('arrivals')}>
                    Arrivals
                  </button>
                  <button type="button" className={`tab-btn text-xs ${tab === 'departures' ? 'active' : ''}`} onClick={() => setTab('departures')}>
                    Departures
                  </button>
                </div>
              </div>

              {tab === 'arrivals' ? (
                <div className="space-y-3">
                  {arrivals.map((g) => (
                    <div
                      key={g.name}
                      className="flex items-center gap-4 p-4 rounded-xl border transition-all hover:shadow-sm"
                      style={{ borderColor: '#F3F4F6' }}
                    >
                      <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {g.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{g.name}</p>
                        <p className="text-xs text-gray-500">
                          Room {g.room} · {g.type} · {g.nights} nights · ETA {g.time}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">{g.amount}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckinGuest({ name: g.name, room: g.room })
                            setCheckinOpen(true)
                          }}
                          className="mt-1 text-xs px-3 py-1 rounded-lg font-medium cursor-pointer transition-all hover:opacity-80"
                          style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.2)' }}
                        >
                          Check In
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {departures.map((g) => (
                    <div key={g.name} className="flex items-center gap-4 p-4 rounded-xl border" style={{ borderColor: '#F3F4F6' }}>
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444' }}
                      >
                        {g.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{g.name}</p>
                        <p className="text-xs text-gray-500">
                          Room {g.room} · {g.type} · Due {g.time}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">{g.amount}</p>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Confirm check-out for ${g.name} (Room ${g.room})?`)) showToast(`${g.name} checked out from Room ${g.room}`)
                          }}
                          className="mt-1 text-xs px-3 py-1 rounded-lg font-medium cursor-pointer"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                          Check Out
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Room Status Map</h3>
                <div className="flex gap-3 text-xs flex-wrap">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded inline-block" style={{ background: '#10B981' }} /> Available
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded inline-block" style={{ background: '#EF4444' }} /> Occupied
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded inline-block" style={{ background: '#F59E0B' }} /> Cleaning
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded inline-block" style={{ background: '#8B5CF6' }} /> Maintenance
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-5 md:grid-cols-8 gap-2">
                {roomMap.map((r) => (
                  <button
                    key={r.num}
                    type="button"
                    className="rounded-lg p-2 text-center cursor-pointer transition-all hover:scale-110"
                    style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid #E5E7EB' }}
                    onClick={() => showToast(`Room ${r.num} status updated (demo)`)}
                  >
                    <p className="text-xs font-bold">{r.num}</p>
                    <div className="w-3 h-3 rounded-full mx-auto mt-1" style={{ background: roomDot(r.status) }} />
                  </button>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Guest Service Requests</h3>
                <span className="badge status-pending text-xs">6 Active</span>
              </div>
              <div className="space-y-3">
                {svcReq.map((r, i) => (
                  <div
                    key={r.guest + r.type}
                    className={`flex items-start gap-3 p-3 rounded-xl ${r.priority === 'urgent' ? 'border-l-4' : ''}`}
                    style={{
                      background: r.priority === 'urgent' ? 'rgba(239,68,68,0.05)' : '#F9FAFB',
                      borderLeftColor: r.priority === 'urgent' ? '#EF4444' : undefined
                    }}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold">{r.guest}</p>
                        <span className="text-xs text-gray-400">Room {r.room}</span>
                        <span
                          className={`badge text-xs ${
                            r.priority === 'urgent' ? 'status-occupied' : r.priority === 'high' ? 'status-pending' : 'status-checked-in'
                          }`}
                        >
                          {r.priority}
                        </span>
                        <span
                          className={`badge text-xs ${
                            r.status === 'pending' ? 'status-pending' : r.status === 'in-progress' ? 'status-checked-in' : 'status-confirmed'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {r.type}: {r.desc}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">⏰ {r.time}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        const btn = e.currentTarget
                        btn.textContent = '✓ Assigned'
                        btn.style.background = 'rgba(16,185,129,0.1)'
                        btn.style.color = '#059669'
                        showToast(`Request #${i + 1} assigned`)
                      }}
                      className="text-xs px-3 py-1 rounded-lg font-medium flex-shrink-0 cursor-pointer"
                      style={{ background: 'rgba(201,169,110,0.1)', color: '#A0783A', border: '1px solid rgba(201,169,110,0.2)' }}
                    >
                      Assign
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Housekeeping</h3>
              <div className="space-y-2 mb-4">
                {hkProgress.map((h) => (
                  <div key={h.label}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">{h.label}</span>
                      <span className="font-bold" style={{ color: h.color }}>
                        {h.value}
                      </span>
                    </div>
                    <div className="progress-bar mb-3">
                      <div className="progress-fill" style={{ width: `${(h.value / h.total) * 100}%`, background: h.color }} />
                    </div>
                  </div>
                ))}
              </div>
              <Link to={withRole('/housekeeping', role)} className="gold-btn w-full block text-center text-sm">
                Manage Housekeeping
              </Link>
            </div>

            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Reservations</h3>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Today&apos;s arrivals</span>
                  <span className="font-bold text-green-600">8</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Today&apos;s departures</span>
                  <span className="font-bold text-red-500">5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">In-house guests</span>
                  <span className="font-bold">24</span>
                </div>
              </div>
              <Link to={withRole('/booking', role)} className="gold-btn w-full block text-center text-sm">
                View All Reservations
              </Link>
            </div>

            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Staff On Duty</h3>
              <div className="space-y-3">
                {staffDuty.map((s) => (
                  <div key={s.name} className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{
                        background: s.status === 'active' ? 'linear-gradient(135deg, #10B981, #059669)' : 'linear-gradient(135deg, #F59E0B, #D97706)'
                      }}
                    >
                      {s.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-gray-400">{s.role}</p>
                    </div>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: s.status === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                        color: s.status === 'active' ? '#059669' : '#D97706'
                      }}
                    >
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Walk-in Check-in</h3>
              <div className="space-y-3">
                <input type="text" id="walkinName" placeholder="Guest name" className="input-field text-sm" />
                <select id="walkinRoom" className="input-field text-sm" defaultValue="">
                  <option value="">Select Room...</option>
                  <option value="101">101 - Standard (Available)</option>
                  <option value="103">103 - Standard (Available)</option>
                  <option value="204">204 - Deluxe (Available)</option>
                  <option value="301">301 - Suite (Available)</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" className="input-field text-sm" defaultValue="2026-03-10" />
                  <input type="date" className="input-field text-sm" defaultValue="2026-03-12" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const name = (document.getElementById('walkinName') as HTMLInputElement)?.value
                    const room = (document.getElementById('walkinRoom') as HTMLSelectElement)?.value
                    if (!name || !room) {
                      showToast('Please enter guest name and select a room')
                      return
                    }
                    showToast(`Walk-in guest "${name}" checked in to Room ${room}`)
                  }}
                  className="gold-btn w-full text-sm flex items-center justify-center gap-2"
                >
                  <i className="fas fa-user-check" /> Quick Check-in
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {checkinOpen ? (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal-content">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)' }}>
                <i className="fas fa-user-check text-green-500 text-xl" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold">Guest Check-in</h3>
                <p className="text-sm text-gray-500">{checkinGuest.name}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl mb-5" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <p className="text-sm font-semibold text-green-800">Room {checkinGuest.room} — Ready for check-in</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setCheckinOpen(false)} className="flex-1 py-3 rounded-xl border font-medium text-sm" style={{ borderColor: '#E5E7EB' }}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Guest successfully checked in!')
                  setCheckinOpen(false)
                }}
                className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
                style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
              >
                ✓ Confirm Check-in
              </button>
            </div>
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
