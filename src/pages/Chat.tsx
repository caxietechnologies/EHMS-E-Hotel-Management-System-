import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout'
import { usePortalRole } from '../hooks/usePortalRole'
import { withRole } from '../lib/portal'
import { api } from '../lib/api'

type Msg = { role: 'user' | 'bot'; text: string; time?: string }

const guestConvs = [
  { id: 'front-desk', name: 'Front Desk', icon: 'fa-concierge-bell', msg: 'Your room is ready!', time: '5 min', unread: 2, online: true },
  { id: 'concierge', name: 'Concierge Team', icon: 'fa-bell', msg: 'Restaurant reserved for 8PM', time: '1 hr', unread: 0, online: true },
  { id: 'room-service', name: 'Room Service', icon: 'fa-utensils', msg: 'Order delivered to Room 201', time: '2 hr', unread: 0, online: false },
  { id: 'housekeeping', name: 'Housekeeping', icon: 'fa-broom', msg: 'Room cleaned & ready', time: '3 hr', unread: 0, online: false }
]

const staffConvs = [
  { id: 'james', name: 'James Richardson', room: '201', msg: 'Dinner for 2 — Steak & Wine', time: '5 min', unread: 1, online: true },
  { id: 'sofia', name: 'Sofia Martinez', room: '301', msg: 'Extra towels needed', time: '20 min', unread: 0, online: true },
  { id: 'emma', name: 'Emma Thompson', room: '401', msg: 'Restaurant reservation 8PM', time: '1 hr', unread: 0, online: false },
  { id: 'william', name: 'William Chen', room: '101', msg: 'AC issue in my room', time: '2 hr', unread: 2, online: false }
]

function formatBold(text: string) {
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />')
}

export default function Chat() {
  const role = usePortalRole()
  const cfg =
    role === 'guest'
      ? {
          navLabel: 'Support Chat',
          title: 'Guest Support & Elite AI Chat',
          subtitle: 'Get help from our team or Elite AI',
          placeholder: 'Ask Elite anything about your stay...'
        }
      : role === 'staff'
        ? {
            navLabel: 'Guest Messages',
            title: 'Guest Communications',
            subtitle: 'Manage guest messages and support requests',
            placeholder: 'Type a message to the guest...'
          }
        : {
            navLabel: 'Communications',
            title: 'Hotel Communications',
            subtitle: 'All guest and staff communications',
            placeholder: 'Type a message...'
          }

  const [tab, setTab] = useState<'elite' | 'staff'>('elite')
  const [conv, setConv] = useState('elite')
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const welcome =
      role === 'guest'
        ? "Welcome, James! I'm Elite, your personal AI hotel concierge. I'm here 24/7 to assist you with anything you need during your stay at Elite Hotel. 🌟\n\nHow can I make your stay extraordinary today?"
        : role === 'staff'
          ? "Hello, Front Desk. I'm Elite AI. I can assist you with guest queries, room information, and service coordination. How can I help?"
          : "Hello, Alex. I'm Elite AI. I can provide hotel analytics, guest insights, and operational support. How can I assist you today?"
    setMsgs([{ role: 'bot', text: welcome }])
  }, [role])

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, typing])

  const send = useCallback(async () => {
    const t = input.trim()
    if (!t || typing) return
    setInput('')
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    setMsgs((m) => [...m, { role: 'user', text: t, time }])
    if (conv === 'elite') {
      setTyping(true)
      try {
        const res = await api.chat(t)
        setMsgs((m) => [...m, { role: 'bot', text: res.response }])
      } catch {
        setMsgs((m) => [...m, { role: 'bot', text: 'Please try again or contact the front desk.' }])
      } finally {
        setTyping(false)
      }
    } else {
      setTyping(true)
      setTimeout(() => {
        setTyping(false)
        setMsgs((m) => [
          ...m,
          {
            role: 'bot',
            text: role === 'guest' ? 'Thank you. A staff member will respond shortly. ✓' : 'Message sent to guest. They will be notified shortly. ✓'
          }
        ])
      }, 900)
    }
  }, [input, typing, conv, role])

  const quick = useCallback((m: string) => {
    if (typing) return
    setMsgs((x) => [...x, { role: 'user', text: m }])
    setTyping(true)
    api
      .chat(m)
      .then((r) => setMsgs((x) => [...x, { role: 'bot', text: r.response }]))
      .catch(() => setMsgs((x) => [...x, { role: 'bot', text: 'Error — try again.' }]))
      .finally(() => setTyping(false))
  }, [typing])

  const guestSuggestions = [
    '🍽 Order room service',
    '🧹 Request housekeeping',
    '🏊 Pool hours',
    '🍸 Bar & restaurant info',
    '✈ Airport transfer',
    '💆 Spa booking',
    '🔑 Late check-out',
    '📶 WiFi password'
  ]

  const staffTopics = [
    { icon: '🛏', label: 'Room availability', action: 'Show available rooms' },
    { icon: '📋', label: 'Today bookings', action: 'What are today bookings' },
    { icon: '🔑', label: 'Check-in policy', action: 'check in' },
    { icon: '🏊', label: 'Hotel amenities', action: 'amenities' },
    { icon: '⭐', label: 'Guest satisfaction', action: 'guest satisfaction' },
    { icon: '💰', label: 'Revenue info', action: 'revenue' }
  ]

  const guestTopics = [
    { icon: '🛏', label: 'Room Information', action: 'Tell me about my room' },
    { icon: '🍽', label: 'Room Service Menu', action: 'Show me the room service menu' },
    { icon: '🏊', label: 'Hotel Amenities', action: 'What amenities do you have' },
    { icon: '💆', label: 'Spa & Wellness', action: 'Tell me about the spa' },
    { icon: '🍸', label: 'Dining Options', action: 'What restaurants are available' },
    { icon: '✈', label: 'Transportation', action: 'I need airport transfer' },
    { icon: '💰', label: 'Billing & Payment', action: 'Tell me about payment options' },
    { icon: '📋', label: 'Check-out Info', action: 'What time is check-out' }
  ]

  return (
    <PortalLayout role={role} activeLabel={cfg.navLabel} title={cfg.title} subtitle={cfg.subtitle} showEliteChat={false}>
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 'calc(100vh - 73px)' }}>
        <div className="w-72 border-r flex flex-col flex-shrink-0" style={{ borderColor: 'rgba(201,169,110,0.15)', background: 'white' }}>
          <div className="p-4 border-b" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
            <input type="text" placeholder="Search conversations..." className="input-field text-sm" />
          </div>
          <div className="p-3 border-b flex gap-2" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
            <button type="button" className={`tab-btn text-xs flex-1 ${tab === 'elite' ? 'active' : ''}`} onClick={() => setTab('elite')}>
              Elite AI
            </button>
            <button type="button" className={`tab-btn text-xs flex-1 ${tab === 'staff' ? 'active' : ''}`} onClick={() => setTab('staff')}>
              {role === 'guest' ? 'Staff' : 'Guests'}
            </button>
          </div>
          <div className="overflow-y-auto flex-1">
            <button
              type="button"
              onClick={() => setConv('elite')}
              className="w-full p-3 cursor-pointer text-left transition-all"
              style={{ background: conv === 'elite' ? 'rgba(201,169,110,0.08)' : undefined }}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                    <i className="fas fa-robot text-white text-sm" />
                  </div>
                  <div className="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">Elite AI Concierge</p>
                    <span className="text-xs text-gray-400">Now</span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">Always here to help...</p>
                </div>
              </div>
            </button>

            {tab === 'staff' && role === 'guest'
              ? guestConvs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setConv(c.id)}
                    className="w-full p-3 cursor-pointer hover:bg-gray-50 text-left"
                    style={{ background: conv === c.id ? 'rgba(201,169,110,0.06)' : undefined }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-amber-50">
                          <i className={`fas ${c.icon} text-sm`} style={{ color: '#C9A96E' }} />
                        </div>
                        {c.online ? (
                          <div className="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white" />
                        ) : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-sm">{c.name}</p>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-gray-400">{c.time}</span>
                            {c.unread > 0 ? (
                              <span className="w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">{c.unread}</span>
                            ) : null}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{c.msg}</p>
                      </div>
                    </div>
                  </button>
                ))
              : null}
            {tab === 'staff' && role !== 'guest'
              ? staffConvs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setConv(c.id)}
                    className="w-full p-3 cursor-pointer hover:bg-gray-50 text-left"
                    style={{ background: conv === c.id ? 'rgba(201,169,110,0.06)' : undefined }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {c.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        {c.online ? (
                          <div className="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white" />
                        ) : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-sm">{c.name}</p>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-gray-400">{c.time}</span>
                            {c.unread > 0 ? (
                              <span className="w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">{c.unread}</span>
                            ) : null}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 truncate">
                          Room {c.room} · {c.msg}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              : null}
          </div>
        </div>

        <div className="flex-1 flex flex-col" style={{ background: 'var(--cream)' }}>
          <div className="p-4 bg-white border-b flex items-center gap-3" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
            <div className="relative">
              <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                <i className={`fas ${conv === 'elite' ? 'fa-robot' : 'fa-comments'} text-white text-sm`} />
              </div>
              <div className="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white animate-pulse" />
            </div>
            <div>
              <p className="font-semibold">{conv === 'elite' ? 'Elite AI Concierge' : 'Conversation'}</p>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full" />
                <p className="text-xs text-gray-500">Online · Responds instantly</p>
              </div>
            </div>
            <div className="ml-auto flex gap-3">
              <button type="button" className="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50" style={{ borderColor: '#E5E7EB' }}>
                <i className="fas fa-phone text-xs text-gray-400" />
              </button>
              <button type="button" className="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50" style={{ borderColor: '#E5E7EB' }}>
                <i className="fas fa-ellipsis-v text-xs text-gray-400" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="text-center">
              <span className="text-xs text-gray-400 px-3 py-1 rounded-full" style={{ background: 'rgba(0,0,0,0.06)' }}>
                Today, March 12, 2026
              </span>
            </div>
            {msgs.map((m, i) => (
              <div key={i} className={`flex gap-3 animate-fade-in ${m.role === 'user' ? 'justify-end' : ''}`}>
                {m.role === 'bot' ? (
                  <div className="w-9 h-9 rounded-full gold-gradient flex-shrink-0 flex items-center justify-center">
                    <i className="fas fa-robot text-white text-xs" />
                  </div>
                ) : null}
                <div>
                  {m.role === 'bot' && i === 0 && role === 'guest' ? (
                    <div className="chat-bubble-bot">
                      <p className="font-semibold mb-1 text-yellow-300">Elite AI Concierge ✨</p>
                      <span dangerouslySetInnerHTML={{ __html: formatBold(m.text) }} />
                    </div>
                  ) : m.role === 'bot' ? (
                    <div className="chat-bubble-bot" dangerouslySetInnerHTML={{ __html: formatBold(m.text) }} />
                  ) : (
                    <div className="chat-bubble-user" dangerouslySetInnerHTML={{ __html: formatBold(m.text) }} />
                  )}
                  {m.time ? <p className="text-xs text-gray-400 mt-1 ml-1">{m.time}</p> : null}
                </div>
                {m.role === 'user' ? (
                  <div
                    className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: 'linear-gradient(135deg, #C9A96E, #A0783A)' }}
                  >
                    JR
                  </div>
                ) : null}
              </div>
            ))}

            {role === 'guest' && conv === 'elite' ? (
              <div className="flex flex-wrap gap-2 ml-12">
                {guestSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => quick(s)}
                    className="text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-all hover:scale-105"
                    style={{ background: 'white', borderColor: 'rgba(201,169,110,0.3)', color: '#A0783A' }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : null}

            {typing ? (
              <div className="px-6 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full gold-gradient flex items-center justify-center">
                    <i className="fas fa-robot text-white text-xs" />
                  </div>
                  <div className="chat-bubble-bot py-3 px-4" style={{ width: 'fit-content' }}>
                    <div className="flex gap-1 items-center">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
            <div ref={bottom} />
          </div>

          <div className="p-4 bg-white border-t" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void send()
                    }
                  }}
                  placeholder={cfg.placeholder}
                  className="input-field text-sm"
                  rows={1}
                  style={{ resize: 'none', minHeight: 44 }}
                />
              </div>
              <button type="button" onClick={() => void send()} className="gold-btn px-4 py-3 flex items-center justify-center" disabled={typing}>
                <i className="fas fa-paper-plane" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">Elite AI · Powered by Smart Hotel Intelligence · Available 24/7</p>
          </div>
        </div>

        <div className="w-64 border-l flex-col hidden lg:flex" style={{ borderColor: 'rgba(201,169,110,0.15)', background: 'white' }}>
          <div className="p-5 border-b text-center" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
            <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-robot text-white text-xl" />
            </div>
            <p className="font-display font-bold">Elite AI</p>
            <p className="text-xs text-gray-500 mt-1">Your Personal Concierge</p>
            <div className="flex items-center justify-center gap-1 mt-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-xs text-green-600 font-medium">Online 24/7</span>
            </div>
          </div>
          <div className="p-5 flex-1 overflow-y-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Quick Topics</p>
            <div className="space-y-2">
              {role === 'guest'
                ? guestTopics.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => quick(t.action)}
                      className="w-full text-left p-2 rounded-xl text-sm hover:bg-gray-50 transition-all flex items-center gap-2"
                    >
                      <span>{t.icon}</span>
                      <span className="text-xs">{t.label}</span>
                    </button>
                  ))
                : staffTopics.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => quick(t.action)}
                      className="w-full text-left p-2 rounded-xl text-sm hover:bg-gray-50 transition-all flex items-center gap-2"
                    >
                      <span>{t.icon}</span>
                      <span className="text-xs">{t.label}</span>
                    </button>
                  ))}
            </div>

            {role === 'guest' ? (
              <div className="mt-5 pt-5 border-t" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Your Stay</p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Room</span>
                    <span className="font-semibold">201 Deluxe</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Check-in</span>
                    <span className="font-semibold">Mar 10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Check-out</span>
                    <span className="font-semibold">Mar 14</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nights Left</span>
                    <span className="font-semibold" style={{ color: '#C9A96E' }}>
                      2 nights
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 pt-5 border-t" style={{ borderColor: 'rgba(201,169,110,0.15)' }}>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Quick Links</p>
                <div className="space-y-2">
                  <Link to={withRole('/frontdesk', role)} className="flex items-center gap-2 text-xs p-2 rounded-xl hover:bg-gray-50 transition-all" style={{ color: '#3B82F6' }}>
                    <i className="fas fa-concierge-bell w-4" /> Front Desk
                  </Link>
                  <Link to={withRole('/rooms', role)} className="flex items-center gap-2 text-xs p-2 rounded-xl hover:bg-gray-50 transition-all" style={{ color: '#C9A96E' }}>
                    <i className="fas fa-bed w-4" /> Room Management
                  </Link>
                  <Link to={withRole('/booking', role)} className="flex items-center gap-2 text-xs p-2 rounded-xl hover:bg-gray-50 transition-all" style={{ color: '#10B981' }}>
                    <i className="fas fa-calendar w-4" /> Reservations
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
