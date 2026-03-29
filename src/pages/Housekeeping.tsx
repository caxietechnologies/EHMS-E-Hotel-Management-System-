import { useState } from 'react'
import { PortalLayout } from '../components/PortalLayout'
import { usePortalRole } from '../hooks/usePortalRole'

const stats = [
  { label: 'Total Rooms', value: '50', color: '#6B7280' },
  { label: 'To Clean', value: '8', color: '#F59E0B' },
  { label: 'In Progress', value: '3', color: '#3B82F6' },
  { label: 'Completed', value: '22', color: '#10B981' },
  { label: 'Maintenance', value: '3', color: '#EF4444' }
]

const board = [
  { room: '101', type: 'Standard', floor: 1, status: 'pending', priority: 'high', assigned: 'Maria S.', checkOut: '11:00', notes: 'Guest checked out. Deep clean required.' },
  { room: '102', type: 'Standard', floor: 1, status: 'in-progress', priority: 'normal', assigned: 'John D.', checkOut: '-', notes: 'DND sign removed. Proceed.' },
  { room: '103', type: 'Standard', floor: 1, status: 'done', priority: 'normal', assigned: 'Maria S.', checkOut: '10:30', notes: 'Ready for new guest arrival at 14:00' },
  { room: '202', type: 'Deluxe', floor: 2, status: 'pending', priority: 'high', assigned: 'Unassigned', checkOut: '11:00', notes: 'VIP arrival at 15:00. Flowers & champagne requested.' },
  { room: '204', type: 'Deluxe', floor: 2, status: 'done', priority: 'normal', assigned: 'Lisa P.', checkOut: '10:00', notes: 'Completed. Inspection done.' },
  { room: '302', type: 'Suite', floor: 3, status: 'maintenance', priority: 'urgent', assigned: 'Tom W.', checkOut: '-', notes: 'AC unit malfunction. HVAC team notified.' },
  { room: '303', type: 'Suite', floor: 3, status: 'pending', priority: 'high', assigned: 'Unassigned', checkOut: '11:00', notes: 'Heavy cleaning needed. Guest had 3-night stay.' },
  { room: '403', type: 'Presidential', floor: 4, status: 'in-progress', priority: 'urgent', assigned: 'Maria S.', checkOut: '12:00', notes: 'VIP suite prep. White glove service required.' }
]

const schedule = [
  { time: '08:00', task: 'Morning briefing', person: 'All Staff', icon: '☀', done: true },
  { time: '08:30', task: 'Start 1F rooms', person: 'Maria S.', icon: '🧹', done: true },
  { time: '09:30', task: 'Complete checkouts', person: 'Team', icon: '🔑', done: true },
  { time: '11:00', task: '2F deep clean', person: 'John D.', icon: '✨', done: false },
  { time: '13:00', task: 'VIP suite prep', person: 'Maria S.', icon: '👑', done: false },
  { time: '14:00', task: 'Afternoon check', person: 'Supervisor', icon: '📋', done: false }
]

const team = [
  { name: 'Maria Santos', rooms: 5, completed: 3, status: 'active' },
  { name: 'John Davis', rooms: 4, completed: 2, status: 'active' },
  { name: 'Lisa Park', rooms: 4, completed: 4, status: 'break' },
  { name: 'Tom Williams', rooms: 3, completed: 1, status: 'active', role: 'Maintenance' }
]

export default function Housekeeping() {
  const role = usePortalRole()
  const [hkTab, setHkTab] = useState<'all' | 'pending' | 'in-progress' | 'done'>('all')
  const [toast, setToast] = useState<string | null>(null)

  const subtitle =
    role === 'admin' ? 'Manage all room cleaning and maintenance schedules' : 'Manage room cleaning and maintenance schedules'

  const filtered =
    hkTab === 'all' ? board : board.filter((r) => (hkTab === 'done' ? r.status === 'done' : r.status === hkTab))

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  return (
    <PortalLayout role={role} activeLabel="Housekeeping" title="Housekeeping Dashboard" subtitle={subtitle}>
      <div className="p-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="stat-card text-center">
              <p className="text-2xl font-bold mb-0.5" style={{ color: s.color }}>
                {s.value}
              </p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                <h3 className="font-display text-lg font-bold">Room Housekeeping Board</h3>
                <div className="flex gap-2 flex-wrap">
                  {(['all', 'pending', 'in-progress', 'done'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`tab-btn text-xs ${hkTab === t ? 'active' : ''}`}
                      onClick={() => setHkTab(t)}
                    >
                      {t === 'all' ? 'All' : t === 'in-progress' ? 'In Progress' : t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3" id="hkBoard">
                {filtered.map((r) => (
                  <div
                    key={r.room}
                    className="flex items-start gap-4 p-4 rounded-xl border hk-item transition-all hover:shadow-sm"
                    style={{
                      borderColor: r.priority === 'urgent' ? 'rgba(239,68,68,0.3)' : r.status === 'done' ? 'rgba(16,185,129,0.2)' : '#F3F4F6',
                      background: r.status === 'done' ? 'rgba(16,185,129,0.03)' : r.priority === 'urgent' ? 'rgba(239,68,68,0.02)' : 'white'
                    }}
                  >
                    <div className="flex-shrink-0 text-center">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm text-white mb-1"
                        style={{
                          background:
                            r.status === 'done'
                              ? 'linear-gradient(135deg, #10B981, #059669)'
                              : r.status === 'in-progress'
                                ? 'linear-gradient(135deg, #3B82F6, #2563EB)'
                                : r.status === 'maintenance'
                                  ? 'linear-gradient(135deg, #EF4444, #DC2626)'
                                  : 'linear-gradient(135deg, #F59E0B, #D97706)'
                        }}
                      >
                        {r.room}
                      </div>
                      <p className="text-xs text-gray-400">Floor {r.floor}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="font-semibold text-sm">{r.type} Room</p>
                        <span
                          className={`badge text-xs ${
                            r.status === 'done'
                              ? 'status-confirmed'
                              : r.status === 'in-progress'
                                ? 'status-checked-in'
                                : r.status === 'maintenance'
                                  ? 'status-occupied'
                                  : 'status-cleaning'
                          }`}
                        >
                          {r.status.replace('-', ' ')}
                        </span>
                        {r.priority === 'urgent' ? <span className="badge text-xs status-occupied">URGENT</span> : null}
                        {r.priority === 'high' ? <span className="badge text-xs status-pending">HIGH</span> : null}
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{r.notes}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>
                          <i className="fas fa-user mr-1" />
                          {r.assigned}
                        </span>
                        {r.checkOut !== '-' ? (
                          <span>
                            <i className="fas fa-sign-out-alt mr-1" />
                            CO: {r.checkOut}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 flex-shrink-0">
                      {r.status !== 'done' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => showToast(`Room ${r.room} status updated (demo)`)}
                            className="text-xs px-2 py-1 rounded-lg font-medium whitespace-nowrap"
                            style={{
                              background: r.status === 'pending' ? 'rgba(59,130,246,0.1)' : 'rgba(16,185,129,0.1)',
                              color: r.status === 'pending' ? '#2563EB' : '#059669'
                            }}
                          >
                            {r.status === 'pending' ? 'Start' : 'Complete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => showToast(`Assign HK for Room ${r.room}`)}
                            className="text-xs px-2 py-1 rounded-lg font-medium"
                            style={{ background: 'rgba(201,169,110,0.1)', color: '#A0783A' }}
                          >
                            Assign
                          </button>
                        </>
                      ) : (
                        <span className="text-green-500 text-lg text-center">✓</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Today&apos;s Schedule</h3>
              <div className="relative pl-8">
                <div className="timeline-line" />
                {schedule.map((t) => (
                  <div key={t.time} className="relative mb-4">
                    <div
                      className={`absolute -left-8 w-6 h-6 rounded-full flex items-center justify-center text-sm ${t.done ? '' : 'border-2'}`}
                      style={t.done ? { background: 'linear-gradient(135deg, #C9A96E, #A0783A)' } : { background: 'white', borderColor: 'rgba(201,169,110,0.4)' }}
                    >
                      {t.done ? <i className="fas fa-check text-white text-xs" /> : <div className="w-2 h-2 rounded-full" style={{ background: '#C9A96E' }} />}
                    </div>
                    <div className={t.done ? 'opacity-60' : ''}>
                      <p className="text-xs font-bold" style={{ color: '#C9A96E' }}>
                        {t.time}
                      </p>
                      <p className="text-sm font-medium">
                        {t.icon} {t.task}
                      </p>
                      <p className="text-xs text-gray-400">{t.person}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold">HK Team Today</h3>
                <span className="badge text-xs status-confirmed">4 Active</span>
              </div>
              <div className="space-y-3">
                {team.map((s) => (
                  <div key={s.name} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F9FAFB' }}>
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #C9A96E, #A0783A)' }}
                    >
                      {s.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{s.name}</p>
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.status === 'active' ? '#10B981' : '#F59E0B' }} />
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="progress-bar flex-1" style={{ height: 4 }}>
                          <div className="progress-fill" style={{ width: `${(s.completed / s.rooms) * 100}%`, height: 4 }} />
                        </div>
                        <span className="text-xs text-gray-500">
                          {s.completed}/{s.rooms}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Log Maintenance Issue</h3>
              <div className="space-y-3">
                <select className="input-field text-sm" defaultValue="">
                  <option value="">Select Room...</option>
                  {['101', '102', '201', '202', '301', '302', '401', '402'].map((r) => (
                    <option key={r} value={r}>
                      Room {r}
                    </option>
                  ))}
                </select>
                <select className="input-field text-sm" defaultValue="">
                  <option value="">Issue Type...</option>
                  <option>AC/Heating</option>
                  <option>Plumbing</option>
                  <option>Electrical</option>
                  <option>Furniture</option>
                  <option>Other</option>
                </select>
                <textarea placeholder="Describe the issue..." className="input-field text-sm" rows={2} style={{ resize: 'none' }} />
                <button type="button" onClick={() => showToast('Maintenance logged (demo)')} className="gold-btn w-full text-sm flex items-center justify-center gap-2">
                  <i className="fas fa-wrench" /> Log Issue
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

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
