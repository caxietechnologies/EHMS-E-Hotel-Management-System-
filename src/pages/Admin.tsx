/* eslint-disable @typescript-eslint/no-explicit-any -- Chart.js UMD instances & tooltip ctx */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout'
import { withRole } from '../lib/portal'
import { api } from '../lib/api'

const kpis = [
  { label: 'Occupancy Rate', value: '76%', icon: 'fa-hotel', color: '#C9A96E', change: '+4%', up: true, sub: '38 of 50 rooms' },
  { label: "Today's Revenue", value: '$8,240', icon: 'fa-dollar-sign', color: '#10B981', change: '+12%', up: true, sub: 'vs. yesterday' },
  { label: 'Monthly Revenue', value: '$128.5K', icon: 'fa-chart-line', color: '#3B82F6', change: '+8%', up: true, sub: 'March 2026' },
  { label: 'Guest Satisfaction', value: '4.8/5', icon: 'fa-star', color: '#F59E0B', change: '+0.1', up: true, sub: 'Based on 124 reviews' }
]

const occLegend = [
  { label: 'Occupied', value: 24, color: '#EF4444' },
  { label: 'Available', value: 18, color: '#10B981' },
  { label: 'Cleaning', value: 5, color: '#F59E0B' },
  { label: 'Maintenance', value: 3, color: '#8B5CF6' }
]

const satisfaction = [
  { label: 'Cleanliness', score: 4.9, pct: 98 },
  { label: 'Service Quality', score: 4.8, pct: 96 },
  { label: 'Room Comfort', score: 4.7, pct: 94 },
  { label: 'Food & Dining', score: 4.6, pct: 92 },
  { label: 'Value for Money', score: 4.5, pct: 90 },
  { label: 'AI Concierge', score: 4.9, pct: 98 }
]

const recentBookings = [
  { guest: 'Emma Thompson', room: '401 Presidential', dates: 'Mar 13-17', amount: '$3,600', status: 'confirmed' },
  { guest: 'James Richardson', room: '201 Deluxe', dates: 'Mar 10-14', amount: '$1,000', status: 'checked-in' },
  { guest: 'Sofia Martinez', room: '301 Suite', dates: 'Mar 11-13', amount: '$900', status: 'confirmed' },
  { guest: 'William Chen', room: '101 Standard', dates: 'Mar 12-15', amount: '$450', status: 'pending' },
  { guest: 'Amara Osei', room: '203 Deluxe', dates: 'Mar 14-18', amount: '$1,000', status: 'confirmed' }
]

const staffRows = [
  { name: 'Maria Santos', role: 'Head Housekeeper', rating: 4.9, tasks: 12, status: 'active' },
  { name: 'David Kim', role: 'Front Desk Manager', rating: 4.8, tasks: 8, status: 'active' },
  { name: 'Sarah Johnson', role: 'Senior Concierge', rating: 4.9, tasks: 15, status: 'active' },
  { name: 'Tom Williams', role: 'Maintenance Supervisor', rating: 4.7, tasks: 6, status: 'break' },
  { name: 'Lisa Park', role: 'Restaurant Manager', rating: 4.8, tasks: 20, status: 'active' }
]

const revenueBreakdown = [
  { label: 'Room Revenue', value: '$98,200', pct: 76 },
  { label: 'F&B Revenue', value: '$18,500', pct: 14 },
  { label: 'Spa & Services', value: '$11,800', pct: 9 }
]

const quickNav = [
  { href: '/rooms', icon: 'fa-bed', label: 'Room Management', color: '#C9A96E' },
  { href: '/booking', icon: 'fa-calendar', label: 'All Reservations', color: '#3B82F6' },
  { href: '/housekeeping', icon: 'fa-broom', label: 'Housekeeping', color: '#10B981' },
  { href: '/frontdesk', icon: 'fa-concierge-bell', label: 'Front Desk View', color: '#7C3AED' }
]

export default function Admin() {
  const role = 'admin' as const
  const revenueRef = useRef<HTMLCanvasElement>(null)
  const occRef = useRef<HTMLCanvasElement>(null)
  const roomTypeRef = useRef<HTMLCanvasElement>(null)
  const weeklyRef = useRef<HTMLCanvasElement>(null)
  const chartsRef = useRef<{ revenue?: any; occ?: any; roomType?: any; weekly?: any }>({})
  const [revMode, setRevMode] = useState<'monthly' | 'weekly'>('monthly')

  useEffect(() => {
    const Chart = window.Chart
    if (!Chart) return

    if (revenueRef.current) {
      chartsRef.current.revenue?.destroy()
      const ctx = revenueRef.current.getContext('2d')
      if (ctx) {
        chartsRef.current.revenue = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
              {
                label: 'Revenue',
                data: [85000, 92000, 128500, 110000, 115000, 130000, 145000, 138000, 122000, 118000, 125000, 140000],
                backgroundColor: 'rgba(201, 169, 110, 0.15)',
                borderColor: '#C9A96E',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#C9A96E',
                pointRadius: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx: any) => '$' + ctx.parsed.y.toLocaleString()
                }
              }
            },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 11 } } },
              y: {
                grid: { color: 'rgba(0,0,0,0.04)' },
                ticks: {
                  font: { size: 11 },
                  callback: (v: any) => '$' + (v / 1000).toFixed(0) + 'K'
                }
              }
            }
          }
        })
      }
    }

    if (occRef.current) {
      chartsRef.current.occ?.destroy()
      const ctx = occRef.current.getContext('2d')
      if (ctx) {
        chartsRef.current.occ = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Occupied', 'Available', 'Cleaning', 'Maintenance'],
            datasets: [
              {
                data: [24, 18, 5, 3],
                backgroundColor: ['#EF4444', '#10B981', '#F59E0B', '#8B5CF6'],
                borderWidth: 0,
                hoverOffset: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx: any) => ctx.label + ': ' + ctx.parsed + ' rooms'
                }
              }
            }
          }
        })
      }
    }

    if (roomTypeRef.current) {
      chartsRef.current.roomType?.destroy()
      const ctx = roomTypeRef.current.getContext('2d')
      if (ctx) {
        chartsRef.current.roomType = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Standard', 'Deluxe', 'Suite', 'Presidential'],
            datasets: [
              {
                label: 'Bookings',
                data: [45, 38, 22, 8],
                backgroundColor: ['rgba(107,114,128,0.7)', 'rgba(37,99,235,0.7)', 'rgba(201,169,110,0.8)', 'rgba(124,58,237,0.7)'],
                borderRadius: 8,
                borderSkipped: false
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 10 } } },
              y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 10 } } }
            }
          }
        })
      }
    }

    if (weeklyRef.current) {
      chartsRef.current.weekly?.destroy()
      const ctx = weeklyRef.current.getContext('2d')
      if (ctx) {
        chartsRef.current.weekly = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
              {
                label: 'Check-ins',
                data: [8, 5, 12, 7, 14, 18, 10],
                backgroundColor: 'rgba(201,169,110,0.8)',
                borderRadius: 6
              },
              {
                label: 'Check-outs',
                data: [5, 7, 8, 9, 11, 13, 9],
                backgroundColor: 'rgba(44,44,44,0.5)',
                borderRadius: 6
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: { font: { size: 10 }, boxWidth: 12 }
              }
            },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 10 } } },
              y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 10 } } }
            }
          }
        })
      }
    }

    return () => {
      Object.values(chartsRef.current).forEach((c) => c?.destroy?.())
      chartsRef.current = {}
    }
  }, [])

  useEffect(() => {
    const c = chartsRef.current.revenue
    if (!c) return
    if (revMode === 'monthly') {
      c.data.labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      c.data.datasets[0].data = [85000, 92000, 128500, 110000, 115000, 130000, 145000, 138000, 122000, 118000, 125000, 140000]
    } else {
      c.data.labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      c.data.datasets[0].data = [12000, 15000, 11000, 18000, 22000, 28000, 20000]
    }
    c.update()
  }, [revMode])

  useEffect(() => {
    api.stats().catch(() => {})
  }, [])

  const addStaff = useCallback(async () => {
    const name = window.prompt('Enter staff member name:')
    if (!name) return
    const roleName = window.prompt('Enter role (e.g. Housekeeper, Concierge):')
    if (!roleName) return
    try {
      await api.postStaff({ name, role: roleName })
      window.alert('Staff member added.')
    } catch {
      window.alert('Could not add staff.')
    }
  }, [])

  return (
    <PortalLayout role={role} activeLabel="Analytics" title="Analytics & Overview" subtitle="Real-time hotel performance insights">
      <div className="p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {kpis.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${s.color}15` }}>
                  <i className={`fas ${s.icon} text-sm`} style={{ color: s.color }} />
                </div>
                <span
                  className="text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"
                  style={{ background: s.up ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: s.up ? '#059669' : '#EF4444' }}
                >
                  <i className={`fas fa-arrow-${s.up ? 'up' : 'down'} text-xs`} />
                  {s.change}
                </span>
              </div>
              <p className="text-2xl font-bold mb-0.5">{s.value}</p>
              <p className="text-xs font-semibold text-gray-500">{s.label}</p>
              <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 luxury-card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-lg font-bold">Revenue Trends</h3>
                <p className="text-xs text-gray-500 mt-0.5">Monthly revenue for 2026</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={`tab-btn text-xs ${revMode === 'monthly' ? 'active' : ''}`}
                  onClick={() => setRevMode('monthly')}
                >
                  Monthly
                </button>
                <button type="button" className={`tab-btn text-xs ${revMode === 'weekly' ? 'active' : ''}`} onClick={() => setRevMode('weekly')}>
                  Weekly
                </button>
              </div>
            </div>
            <div className="h-64">
              <canvas ref={revenueRef} id="revenueChart" />
            </div>
          </div>

          <div className="luxury-card p-6">
            <h3 className="font-display text-lg font-bold mb-5">Room Status</h3>
            <div className="h-48">
              <canvas ref={occRef} id="occupancyChart" />
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {occLegend.map((s) => (
                <div key={s.label} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: s.color }} />
                  <span className="text-xs text-gray-500">{s.label}</span>
                  <span className="text-xs font-bold ml-auto">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="luxury-card p-6">
            <h3 className="font-display text-lg font-bold mb-5">Bookings by Room Type</h3>
            <div className="h-56">
              <canvas ref={roomTypeRef} id="roomTypeChart" />
            </div>
          </div>

          <div className="luxury-card p-6">
            <h3 className="font-display text-lg font-bold mb-5">Satisfaction Scores</h3>
            <div className="space-y-3">
              {satisfaction.map((s) => (
                <div key={s.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-600">{s.label}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span className="font-bold">{s.score}</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${s.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="luxury-card p-6">
            <h3 className="font-display text-lg font-bold mb-5">Bookings This Week</h3>
            <div className="h-56">
              <canvas ref={weeklyRef} id="weeklyChart" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="luxury-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold">Recent Bookings</h3>
              <Link to={withRole('/booking', role)} className="text-xs font-medium" style={{ color: '#C9A96E' }}>
                View All
              </Link>
            </div>
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wider border-b" style={{ borderColor: '#F3F4F6' }}>
                  <th className="pb-3 text-left font-medium">Guest</th>
                  <th className="pb-3 text-left font-medium">Room</th>
                  <th className="pb-3 text-left font-medium">Dates</th>
                  <th className="pb-3 text-left font-medium">Amount</th>
                  <th className="pb-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b.guest + b.dates} className="border-b text-sm" style={{ borderColor: '#F9FAFB' }}>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full gold-gradient flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {b.guest
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <span className="font-medium text-xs">{b.guest}</span>
                      </div>
                    </td>
                    <td className="py-3 text-xs text-gray-500">{b.room}</td>
                    <td className="py-3 text-xs text-gray-500">{b.dates}</td>
                    <td className="py-3 text-xs font-bold">{b.amount}</td>
                    <td className="py-3">
                      <span
                        className={`badge text-xs ${
                          b.status === 'checked-in' ? 'status-checked-in' : b.status === 'confirmed' ? 'status-confirmed' : 'status-pending'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="luxury-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold">Staff Management</h3>
              <button type="button" onClick={() => void addStaff()} className="gold-btn text-xs px-3 py-1.5">
                + Add Staff
              </button>
            </div>
            <div className="space-y-3">
              {staffRows.map((s) => (
                <div key={s.name} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #C9A96E, #A0783A)' }}
                  >
                    {s.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate">{s.name}</p>
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.status === 'active' ? '#10B981' : '#F59E0B' }} />
                    </div>
                    <p className="text-xs text-gray-400">
                      {s.role} · {s.tasks} tasks today
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-1 text-yellow-500 text-xs">
                      <i className="fas fa-star" />
                      <span className="font-bold text-gray-700">{s.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 pt-5 border-t" style={{ borderColor: 'rgba(201,169,110,0.2)' }}>
              <h4 className="font-semibold text-sm mb-3">Revenue Breakdown</h4>
              <div className="space-y-2">
                {revenueBreakdown.map((r) => (
                  <div key={r.label} className="flex items-center gap-3">
                    <div className="progress-bar flex-1">
                      <div className="progress-fill" style={{ width: `${r.pct}%` }} />
                    </div>
                    <span className="text-xs text-gray-500 w-20 text-right">{r.label}</span>
                    <span className="text-xs font-bold w-16 text-right">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="luxury-card p-6 mt-6">
          <h3 className="font-display text-lg font-bold mb-4">Quick Navigation</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickNav.map((a) => (
              <Link
                key={a.href}
                to={withRole(a.href, role)}
                className="p-4 rounded-xl border text-center hover:shadow-md transition-all hover:scale-105 cursor-pointer"
                style={{ background: `${a.color}08`, borderColor: `${a.color}20` }}
              >
                <i className={`fas ${a.icon} text-2xl mb-2 block`} style={{ color: a.color }} />
                <span className="text-xs font-semibold text-gray-700">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
