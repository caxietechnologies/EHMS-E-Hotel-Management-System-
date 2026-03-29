/* eslint-disable @typescript-eslint/no-explicit-any -- booking payload from API */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout'
import { usePortalRole } from '../hooks/usePortalRole'
import { withRole } from '../lib/portal'
import { api } from '../lib/api'
export default function Bookings() {
  const role = usePortalRole()
  const [tab, setTab] = useState<'list' | 'calendar' | 'new'>('list')
  const [bookings, setBookings] = useState<any[]>([])
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [detail, setDetail] = useState<any | null>(null)
  const [calMonth, setCalMonth] = useState(new Date(2026, 2, 1))
  const [selStart, setSelStart] = useState<Date | null>(null)

  const load = useCallback(() => {
    const req = role === 'guest' ? api.bookings({ guestId: 1 }) : api.bookings()
    req.then((r) => setBookings(r.bookings)).catch(() => {})
  }, [role])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    let list = bookings
    if (q.trim()) list = list.filter((b) => b.guestName?.toLowerCase().includes(q.toLowerCase()))
    if (statusFilter) list = list.filter((b) => b.status === statusFilter)
    return list
  }, [bookings, q, statusFilter])

  const kpisGuest = [
    { label: 'Active Bookings', val: '2', icon: 'fa-calendar-check', color: '#10B981' },
    { label: 'Total Stays', val: '8', icon: 'fa-hotel', color: '#3B82F6' },
    { label: 'Nights Booked', val: '21', icon: 'fa-moon', color: '#C9A96E' },
    { label: 'Loyalty Points', val: '2,840', icon: 'fa-star', color: '#F59E0B' }
  ]

  const kpiStaff = useMemo(() => {
    return {
      total: bookings.length,
      conf: bookings.filter((b) => b.status === 'confirmed').length,
      ci: bookings.filter((b) => b.status === 'checked-in').length,
      pend: bookings.filter((b) => b.status === 'pending').length
    }
  }, [bookings])

  const viewTitle = role === 'guest' ? 'My Reservations' : role === 'staff' ? 'Reservations Management' : 'All Bookings & Reports'
  const viewSub =
    role === 'guest' ? 'Manage your bookings and check availability' : role === 'staff' ? 'View and manage all guest reservations' : 'Full booking oversight and analytics'

  const activeNav = role === 'guest' ? 'My Bookings' : 'Reservations'

  const calTitle = calMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })

  const daysInMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate()
  const firstDow = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1).getDay()

  return (
    <PortalLayout role={role} activeLabel={activeNav} title={viewTitle} subtitle={viewSub}>
      <div className="p-8">
        <div className="inline-flex gap-1 p-1 rounded-xl mb-8" style={{ background: 'rgba(201,169,110,.1)' }}>
          <button type="button" className={`tab-btn text-sm ${tab === 'list' ? 'active' : ''}`} onClick={() => setTab('list')}>
            {role === 'guest' ? 'My Reservations' : 'All Bookings'}
          </button>
          <button type="button" className={`tab-btn text-sm ${tab === 'calendar' ? 'active' : ''}`} onClick={() => setTab('calendar')}>
            Availability Calendar
          </button>
          {role !== 'guest' ? (
            <button type="button" className={`tab-btn text-sm ${tab === 'new' ? 'active' : ''}`} onClick={() => setTab('new')}>
              New Booking
            </button>
          ) : null}
        </div>

        {tab === 'list' ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {role === 'guest'
                ? kpisGuest.map((s) => (
                    <div key={s.label} className="stat-card flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${s.color}15` }}>
                        <i className={`fas ${s.icon} text-sm`} style={{ color: s.color }} />
                      </div>
                      <div>
                        <p className="text-xl font-bold">{s.val}</p>
                        <p className="text-xs text-gray-500">{s.label}</p>
                      </div>
                    </div>
                  ))
                : [
                    { label: 'Total Bookings', val: kpiStaff.total, color: '#6B7280', id: 'kpi-total' },
                    { label: 'Confirmed', val: kpiStaff.conf, color: '#10B981', id: 'kpi-conf' },
                    { label: 'Checked In', val: kpiStaff.ci, color: '#3B82F6', id: 'kpi-ci' },
                    { label: 'Pending', val: kpiStaff.pend, color: '#F59E0B', id: 'kpi-pend' }
                  ].map((s) => (
                    <div key={s.id} className="stat-card text-center">
                      <p className="text-2xl font-bold" style={{ color: s.color }}>
                        {s.val}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                    </div>
                  ))}
            </div>

            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <h3 className="font-display text-lg font-bold">{role === 'guest' ? 'My Bookings' : 'All Reservations'}</h3>
                <div className="flex gap-3 flex-wrap">
                  {role !== 'guest' ? (
                    <>
                      <input
                        type="text"
                        placeholder="Search guest…"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        className="input-field text-sm w-40"
                      />
                      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field text-sm w-36">
                        <option value="">All Status</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="checked-in">Checked In</option>
                        <option value="pending">Pending</option>
                        <option value="checked-out">Checked Out</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </>
                  ) : (
                    <Link to={withRole('/rooms', role)} className="gold-btn text-sm px-4 py-2 flex items-center gap-2">
                      <i className="fas fa-plus" /> New Booking
                    </Link>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                {filtered.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">No bookings found.</div>
                ) : (
                  filtered.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-4 p-4 rounded-xl border transition-all hover:bg-gray-50"
                      style={{ borderColor: '#F3F4F6' }}
                    >
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 bg-gray-100">📅</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm">{b.guestName}</p>
                          <span
                            className={`badge text-xs ${
                              b.status === 'checked-in' ? 'status-checked-in' : b.status === 'confirmed' ? 'status-confirmed' : 'status-pending'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Room {b.room} · {b.checkIn} → {b.checkOut} · Ref: {b.ref}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm">${b.amount}</p>
                        <button type="button" className="text-xs mt-1" style={{ color: '#C9A96E' }} onClick={() => setDetail(b)}>
                          Details
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        ) : null}

        {tab === 'calendar' ? (
          <div className="luxury-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold">Availability Calendar</h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50"
                  style={{ borderColor: '#E5E7EB' }}
                >
                  <i className="fas fa-chevron-left text-xs" />
                </button>
                <span className="font-semibold text-sm w-32 text-center">{calTitle}</span>
                <button
                  type="button"
                  onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50"
                  style={{ borderColor: '#E5E7EB' }}
                >
                  <i className="fas fa-chevron-right text-xs" />
                </button>
              </div>
            </div>
            <div className="flex gap-4 mb-4 text-xs flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded" style={{ background: 'linear-gradient(135deg,#C9A96E,#A0783A)' }} />
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-blue-100" />
                In Range
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-100 border border-red-200" />
                Booked
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-4">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d} className="font-bold text-gray-400 py-2">
                  {d}
                </div>
              ))}
              {Array.from({ length: firstDow }).map((_, i) => (
                <div key={`pad-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1
                const d = new Date(calMonth.getFullYear(), calMonth.getMonth(), day)
                const isSel = selStart && d.toDateString() === selStart.toDateString()
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelStart(d)}
                    className="py-2 rounded-lg border transition-all"
                    style={{
                      borderColor: isSel ? '#C9A96E' : '#E5E7EB',
                      background: isSel ? 'rgba(201,169,110,0.15)' : 'white'
                    }}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
            <div className="p-4 rounded-xl text-sm text-center text-gray-500" style={{ background: 'var(--cream)', border: '1px solid rgba(201,169,110,.2)' }}>
              {selStart ? `Selected: ${selStart.toDateString()}` : 'Click a date to start your selection'}
            </div>
            <div className="mt-4">
              <h4 className="font-semibold text-sm mb-3">Available for selected dates:</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  ['Standard', '$150', 5],
                  ['Deluxe', '$250', 3],
                  ['Suite', '$450', 2],
                  ['Presidential', '$900', 1]
                ].map(([t, p, n]) => (
                  <Link
                    key={t}
                    to={withRole('/rooms', role)}
                    className="p-3 rounded-xl border text-center hover:shadow-md transition-all"
                    style={{ borderColor: 'rgba(201,169,110,.2)' }}
                  >
                    <p className="font-semibold text-sm">{t}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {p}/night
                    </p>
                    <span className="badge text-xs status-available mt-2 block text-center">{n} available</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === 'new' && role !== 'guest' ? (
          <div className="luxury-card p-6 max-w-2xl">
            <h3 className="font-display text-lg font-bold mb-5">Create New Reservation</h3>
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault()
                const fd = new FormData(e.currentTarget)
                try {
                  await api.postBooking({
                    guestName: String(fd.get('guestName') || ''),
                    room: String(fd.get('room') || ''),
                    checkIn: String(fd.get('checkIn') || ''),
                    checkOut: String(fd.get('checkOut') || ''),
                    guests: Number(fd.get('guests') || 2),
                    specialRequests: String(fd.get('specialRequests') || '')
                  })
                  window.alert('Reservation created')
                  load()
                  setTab('list')
                } catch (err: any) {
                  window.alert(err?.message || 'Failed')
                }
              }}
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1.5">Guest Name *</label>
                  <input name="guestName" type="text" placeholder="Full name" className="input-field text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1.5">Room Number *</label>
                  <select name="room" className="input-field text-sm" required defaultValue="">
                    <option value="">Select room…</option>
                    {['101', '103', '203', '204', '301', '303', '401', '402'].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1.5">Check-in *</label>
                  <input name="checkIn" type="date" className="input-field text-sm" defaultValue="2026-03-12" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1.5">Check-out *</label>
                  <input name="checkOut" type="date" className="input-field text-sm" defaultValue="2026-03-15" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1.5">Guests</label>
                  <select name="guests" className="input-field text-sm" defaultValue="2">
                    <option>1</option>
                    <option>2</option>
                    <option>3</option>
                    <option>4</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1.5">Payment</label>
                  <select name="payment" className="input-field text-sm">
                    <option>Credit Card</option>
                    <option>Cash</option>
                    <option>Pre-paid</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1.5">Special Requests</label>
                <textarea name="specialRequests" placeholder="Any special requests…" className="input-field text-sm" rows={2} style={{ resize: 'none' }} />
              </div>
              <button type="submit" className="gold-btn flex items-center gap-2">
                <i className="fas fa-calendar-check" /> Create Reservation
              </button>
            </form>
          </div>
        ) : null}
      </div>

      {detail ? (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setDetail(null)}>
          <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-lg font-bold">Booking Details</h3>
              <button type="button" className="text-2xl text-gray-400" onClick={() => setDetail(null)}>
                &times;
              </button>
            </div>
            <pre className="text-xs whitespace-pre-wrap bg-gray-50 p-3 rounded-xl">{JSON.stringify(detail, null, 2)}</pre>
          </div>
        </div>
      ) : null}
    </PortalLayout>
  )
}
