/* eslint-disable @typescript-eslint/no-explicit-any -- room payload from API */
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout'
import { usePortalRole } from '../hooks/usePortalRole'
import { withRole } from '../lib/portal'
import { api } from '../lib/api'
import { getRole } from '../lib/auth'

const TYPE_COLOR: Record<string, string> = {
  Standard: '#6B7280',
  Deluxe: '#2563EB',
  Suite: '#C9A96E',
  Presidential: '#7C3AED'
}

const CHIPS = ['All', 'Available', 'Sea View', 'Jacuzzi', 'Balcony', 'Butler']

export default function Rooms() {
  const role = usePortalRole()
  const authRole = getRole()
  const [rooms, setRooms] = useState<any[]>([])
  const [stats, setStats] = useState<{ total: number; avail: number; occ: number; attn: number } | null>(null)
  const [chip, setChip] = useState('All')
  const [filterType, setFilterType] = useState('')
  const [filterPrice, setFilterPrice] = useState('9999')
  const [filterStatus, setFilterStatus] = useState('')
  const [modalRoom, setModalRoom] = useState<any | null>(null)
  const [bookRoom, setBookRoom] = useState<any | null>(null)
  const [bkIn, setBkIn] = useState('2026-03-12')
  const [bkOut, setBkOut] = useState('2026-03-16')
  const [bookingBusy, setBookingBusy] = useState(false)

  useEffect(() => {
    api
      .rooms()
      .then((r) => setRooms(r.rooms))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (role === 'guest') return
    api
      .stats()
      .then((r) => {
        const s = r.stats
        setStats({
          total: s.totalRooms,
          avail: s.available,
          occ: s.occupied,
          attn: s.cleaning + s.maintenance
        })
      })
      .catch(() => {})
  }, [role])

  const viewTitle =
    role === 'guest' ? 'Browse & Book Rooms' : role === 'staff' ? 'Room Management' : 'Room Inventory & Management'
  const viewSub =
    role === 'guest' ? 'Find your perfect accommodation' : role === 'staff' ? 'View and update room status' : 'Manage rooms, pricing and availability'

  const activeNav =
    role === 'guest' ? 'Browse Rooms' : role === 'staff' || role === 'admin' ? 'Room Management' : 'Browse Rooms'

  const filtered = useMemo(() => {
    const priceMax = parseInt(filterPrice, 10) || 9999
    return rooms.filter((r) => {
      const t = filterType && r.type !== filterType
      const st = filterStatus && r.status !== filterStatus
      const pr = role === 'guest' && r.price > priceMax
      if (t || st || pr) return false
      const amen = (r.amenities || []).join(',').toLowerCase()
      if (chip === 'All') return true
      if (chip === 'Available') return r.status === 'available'
      return amen.includes(chip.toLowerCase())
    })
  }, [rooms, filterType, filterPrice, filterStatus, chip, role])

  const nights = useMemo(() => {
    if (!bookRoom) return 1
    const ci = new Date(bkIn)
    const co = new Date(bkOut)
    return Math.max(1, Math.round((co.getTime() - ci.getTime()) / 86400000))
  }, [bookRoom, bkIn, bkOut])

  async function confirmBooking() {
    if (!bookRoom) return
    setBookingBusy(true)
    try {
      const res = await api.postBooking({
        room: bookRoom.number,
        guestName: 'James Richardson',
        guestId: 1,
        checkIn: bkIn,
        checkOut: bkOut,
        guests: 2,
        specialRequests: ''
      })
      window.alert(`Booking confirmed! Ref: ${(res as any).ref || 'OK'}`)
      setBookRoom(null)
      const r2 = await api.rooms()
      setRooms(r2.rooms)
    } catch (e: any) {
      window.alert(e?.message || 'Booking failed')
    } finally {
      setBookingBusy(false)
    }
  }

  async function updateStatus(id: number, status: string, number: string) {
    try {
      await api.patchRoomStatus(id, status)
      window.alert(`Room ${number} → ${status}`)
      const r2 = await api.rooms()
      setRooms(r2.rooms)
    } catch {
      window.alert('Update failed')
    }
  }

  return (
    <PortalLayout role={role} activeLabel={activeNav} title={viewTitle} subtitle={viewSub}>
      <div className="p-8">
        {role !== 'guest' && stats ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8" id="roomStatsRow">
            <div className="stat-card text-center">
              <p className="text-2xl font-bold" id="stat-total" style={{ color: '#6B7280' }}>
                {stats.total}
              </p>
              <p className="text-xs text-gray-500 mt-1">Total Rooms</p>
            </div>
            <div className="stat-card text-center">
              <p className="text-2xl font-bold" id="stat-avail" style={{ color: '#10B981' }}>
                {stats.avail}
              </p>
              <p className="text-xs text-gray-500 mt-1">Available</p>
            </div>
            <div className="stat-card text-center">
              <p className="text-2xl font-bold" id="stat-occ" style={{ color: '#EF4444' }}>
                {stats.occ}
              </p>
              <p className="text-xs text-gray-500 mt-1">Occupied</p>
            </div>
            <div className="stat-card text-center">
              <p className="text-2xl font-bold" id="stat-attn" style={{ color: '#F59E0B' }}>
                {stats.attn}
              </p>
              <p className="text-xs text-gray-500 mt-1">Needs Attention</p>
            </div>
          </div>
        ) : null}

        <div className="luxury-card p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Check In</label>
              <input type="date" className="input-field text-sm" defaultValue="2026-03-12" />
            </div>
            <div className="md:col-span-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Check Out</label>
              <input type="date" className="input-field text-sm" defaultValue="2026-03-16" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Room Type</label>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field text-sm">
                <option value="">All Types</option>
                <option>Standard</option>
                <option>Deluxe</option>
                <option>Suite</option>
                <option>Presidential</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                {role === 'guest' ? 'Max Price/Night' : 'Status Filter'}
              </label>
              {role === 'guest' ? (
                <select value={filterPrice} onChange={(e) => setFilterPrice(e.target.value)} className="input-field text-sm">
                  <option value="9999">Any Price</option>
                  <option value="200">Under $200</option>
                  <option value="300">Under $300</option>
                  <option value="500">Under $500</option>
                  <option value="1000">Under $1,000</option>
                </select>
              ) : (
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field text-sm">
                  <option value="">All Status</option>
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              )}
            </div>
            <button type="button" className="gold-btn w-full flex items-center justify-center gap-2 text-sm">
              <i className="fas fa-search" /> Search
            </button>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          <span className="text-sm text-gray-400 mt-1">Quick filter:</span>
          {CHIPS.map((f) => {
            const active = chip === f
            return (
              <button
                key={f}
                type="button"
                onClick={() => setChip(f)}
                className="filter-chip px-4 py-1.5 rounded-full text-sm font-medium transition-all border"
                style={{
                  background: active ? 'linear-gradient(135deg,#C9A96E,#A0783A)' : 'white',
                  color: active ? 'white' : '#6B7280',
                  borderColor: active ? 'transparent' : '#E5E7EB'
                }}
              >
                {f}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="roomGrid">
          {filtered.map((r) => {
            const color = TYPE_COLOR[r.type] || '#6B7280'
            const amenStr = (r.amenities || []).join(',').toLowerCase()
            return (
              <div
                key={r.id}
                className="room-card room-item"
                data-type={r.type}
                data-price={r.price}
                data-status={r.status}
                data-amenities={amenStr}
              >
                <div
                  className="relative h-48 flex items-center justify-center text-6xl overflow-hidden"
                  style={{ background: `linear-gradient(135deg,${color}12,${color}28)` }}
                >
                  <span>{r.icon || '🛏'}</span>
                  <div className="absolute inset-0 flex flex-col justify-between p-3">
                    <div className="flex justify-between items-start">
                      <span className={`badge text-xs status-${r.status}`}>
                        {r.status === 'available' ? '✓ Available' : r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                      </span>
                      <span className="text-xs font-bold text-white px-2 py-1 rounded-lg" style={{ background: 'rgba(0,0,0,.55)' }}>
                        Room {r.number}
                      </span>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="text-xs text-white/80 bg-black/40 px-2 py-1 rounded-lg">
                        F{r.floor} · {r.size}
                      </span>
                      <span className="text-white font-bold text-base bg-black/40 px-2 py-1 rounded-lg">
                        ${r.price}
                        <span className="text-xs font-normal">/night</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between mb-1.5">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>
                        {r.type}
                      </span>
                      <h3 className="font-display text-base font-bold mt-0.5">
                        {r.type} {r.number}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-500 text-xs">
                      <i className="fas fa-star" />
                      <span className="text-gray-700 font-semibold">{r.rating ?? 4.8}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mb-2 leading-relaxed">{r.description}</p>
                  <p className="text-xs text-gray-400 mb-2">
                    <i className="fas fa-bed mr-1" />
                    {r.beds}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {(r.amenities || []).slice(0, 4).map((a: string) => (
                      <span key={a} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {a}
                      </span>
                    ))}
                    {(r.amenities || []).length > 4 ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">+{(r.amenities || []).length - 4} more</span>
                    ) : null}
                  </div>

                  {role !== 'guest' ? (
                    <div className="border-t pt-3 mt-3" style={{ borderColor: 'rgba(201,169,110,.15)' }}>
                      <label className="text-xs text-gray-400 block mb-1">Update Status</label>
                      <select
                        defaultValue={r.status}
                        onChange={(e) => void updateStatus(r.id, e.target.value, r.number)}
                        className="input-field text-xs py-1.5 pr-8"
                        style={{ borderColor: 'rgba(201,169,110,.3)' }}
                      >
                        {['available', 'occupied', 'cleaning', 'maintenance'].map((s) => (
                          <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  <div className={`flex gap-2 ${role !== 'guest' ? 'mt-3' : ''}`}>
                    <button
                      type="button"
                      onClick={() => setModalRoom(r)}
                      className="flex-1 py-2 rounded-xl border text-xs font-semibold transition-all hover:bg-gray-50"
                      style={{ borderColor: 'rgba(201,169,110,.3)', color: '#A0783A' }}
                    >
                      Details
                    </button>
                    {role === 'guest' ? (
                      <button
                        type="button"
                        disabled={r.status !== 'available'}
                        onClick={() => setBookRoom(r)}
                        className={`flex-1 gold-btn text-xs py-2 justify-center ${r.status !== 'available' ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {r.status === 'available' ? 'Book Now' : 'Unavailable'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => window.alert(`Assign guest to Room ${r.number} (demo)`)}
                        className="flex-1 text-xs py-2 rounded-xl font-semibold transition-all"
                        style={{ background: 'rgba(59,130,246,.1)', color: '#2563EB', border: '1px solid rgba(59,130,246,.2)' }}
                      >
                        Assign Guest
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {authRole === 'guest' ? (
          <p className="text-xs text-gray-400 mt-6 text-center">
            <Link to={withRole('/booking', role)} className="font-medium" style={{ color: '#C9A96E' }}>
              View my bookings
            </Link>
          </p>
        ) : null}
      </div>

      {modalRoom ? (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setModalRoom(null)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-bold">
                {modalRoom.type} Room {modalRoom.number}
              </h3>
              <button type="button" onClick={() => setModalRoom(null)} className="text-gray-400 text-2xl">
                &times;
              </button>
            </div>
            <div
              className="h-36 rounded-xl flex items-center justify-center text-5xl mb-4"
              style={{ background: 'linear-gradient(135deg,rgba(201,169,110,.1),rgba(201,169,110,.2))' }}
            >
              {modalRoom.icon}
            </div>
            <p className="text-gray-600 text-sm mb-4">{modalRoom.description}</p>
            <div className="flex items-center justify-between p-3 rounded-xl mb-4" style={{ background: 'var(--cream)' }}>
              <span className="font-display text-2xl font-bold">${modalRoom.price}</span>
              <span className="text-gray-400 text-sm">per night</span>
            </div>
            {role === 'guest' && modalRoom.status === 'available' ? (
              <button type="button" onClick={() => { setBookRoom(modalRoom); setModalRoom(null) }} className="gold-btn w-full justify-center gap-2 text-sm">
                <i className="fas fa-calendar-check" /> Book This Room
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {bookRoom ? (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setBookRoom(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-bold">Confirm Reservation</h3>
              <button type="button" onClick={() => setBookRoom(null)} className="text-gray-400 text-2xl">
                &times;
              </button>
            </div>
            <div className="p-4 rounded-xl mb-4" style={{ background: 'var(--cream)', border: '1px solid rgba(201,169,110,.2)' }}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{bookRoom.icon}</span>
                <div>
                  <p className="font-display font-bold">
                    {bookRoom.type} Room {bookRoom.number}
                  </p>
                  <p className="text-sm text-gray-500">${bookRoom.price}/night</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 mb-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 font-semibold block mb-1">Check-in</label>
                  <input type="date" className="input-field text-sm" value={bkIn} onChange={(e) => setBkIn(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-semibold block mb-1">Check-out</label>
                  <input type="date" className="input-field text-sm" value={bkOut} onChange={(e) => setBkOut(e.target.value)} />
                </div>
              </div>
              <select className="input-field text-sm" defaultValue="2 Guests">
                <option>2 Guests</option>
                <option>1 Guest</option>
                <option>3 Guests</option>
                <option>4 Guests</option>
              </select>
              <textarea placeholder="Special requests (optional)…" className="input-field text-sm" rows={2} style={{ resize: 'none' }} />
              <select className="input-field text-sm" defaultValue="card">
                <option value="card">💳 Credit Card on file</option>
                <option>💰 Pay at Hotel</option>
              </select>
            </div>
            <div className="p-3 rounded-xl mb-4 text-sm font-bold text-center" style={{ background: 'rgba(201,169,110,.1)', color: '#A0783A' }}>
              {nights} nights × ${bookRoom.price} = ${(nights * bookRoom.price).toLocaleString()} total
            </div>
            <button type="button" disabled={bookingBusy} onClick={() => void confirmBooking()} className="gold-btn w-full justify-center gap-2">
              <i className="fas fa-check-circle" /> {bookingBusy ? 'Processing…' : 'Confirm Reservation'}
            </button>
          </div>
        </div>
      ) : null}
    </PortalLayout>
  )
}
