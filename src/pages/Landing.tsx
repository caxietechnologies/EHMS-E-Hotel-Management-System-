import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EliteFloatingChat } from '../components/EliteFloatingChat'

const roomTypes = [
  { type: 'Standard', price: 150, icon: '🛏', color: '#6B7280', desc: 'Cozy & comfortable', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'] },
  { type: 'Deluxe', price: 250, icon: '🌊', color: '#2563EB', desc: 'Sea view balcony', amenities: ['WiFi', 'TV', 'AC', 'Balcony', 'Sea View'] },
  { type: 'Suite', price: 450, icon: '⭐', color: '#C9A96E', desc: 'Jacuzzi & lounge', amenities: ['WiFi', 'TV', 'AC', 'Jacuzzi', 'Living Room'] },
  {
    type: 'Presidential',
    price: 900,
    icon: '👑',
    color: '#7C3AED',
    desc: 'Ultimate luxury',
    amenities: ['WiFi', 'Pool', 'Butler', 'Jacuzzi', 'Sea View']
  }
]

const amenities = [
  { icon: '🏊', label: 'Infinity Pool' },
  { icon: '💆', label: 'Luxury Spa' },
  { icon: '🍽', label: 'Fine Dining' },
  { icon: '🏋', label: 'Fitness Center' },
  { icon: '🎭', label: 'Entertainment' },
  { icon: '✈', label: 'Airport Transfer' },
  { icon: '🍸', label: 'Rooftop Bar' },
  { icon: '🧘', label: 'Yoga Studio' },
  { icon: '🚗', label: 'Valet Parking' },
  { icon: '📶', label: 'Free WiFi' },
  { icon: '🛎', label: 'Concierge' },
  { icon: '🤖', label: 'AI Assistant' }
]

const eliteFeatures = [
  { icon: '🗣', title: 'Natural Conversations', desc: 'Chat in plain English — Elite understands context and nuance' },
  { icon: '⚡', title: 'Instant Responses', desc: 'Get answers in seconds, any time of day or night' },
  { icon: '🎯', title: 'Personalized Service', desc: 'Elite remembers your preferences for a tailored experience' }
]

const testimonials = [
  {
    name: 'Sarah Johnson',
    stay: 'Presidential Suite',
    rating: 5,
    text: 'The Elite BOT system made everything seamless. From booking to checkout, the AI assistant was incredibly helpful and responsive. Truly a 5-star experience!'
  },
  {
    name: 'Marcus Williams',
    stay: 'Deluxe Room',
    rating: 5,
    text: 'The room management system is top-notch. I loved being able to request services directly through the app. The Elite AI even remembered my breakfast preferences!'
  },
  {
    name: 'Amara Osei',
    stay: 'Suite',
    rating: 5,
    text: 'Absolutely stunning experience. The Elite BOT platform is intuitive and the hotel staff were always just a message away. Will definitely be returning!'
  }
]

const portals = [
  { role: 'Guest', href: '/login?role=guest', icon: 'fa-user', desc: 'Browse rooms, make bookings & manage your stay', color: '#C9A96E' },
  { role: 'Front Desk', href: '/login?role=staff', icon: 'fa-concierge-bell', desc: 'Check-ins, room management & guest services', color: '#2563EB' },
  { role: 'Administrator', href: '/login?role=admin', icon: 'fa-chart-line', desc: 'Analytics, staff management & hotel operations', color: '#7C3AED' }
]

export default function Landing() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [eliteOpen, setEliteOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const nav = document.getElementById('navbar')
      if (!nav) return
      if (window.scrollY > 50) {
        nav.style.background = 'rgba(44, 44, 44, 0.95)'
        nav.style.backdropFilter = 'blur(12px)'
        nav.style.borderBottom = '1px solid rgba(201,169,110,0.2)'
      } else {
        nav.style.background = 'transparent'
        nav.style.backdropFilter = 'none'
        nav.style.borderBottom = 'none'
      }
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const els = document.querySelectorAll('.room-card, .luxury-card, .stat-card')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          ;(entry.target as HTMLElement).style.opacity = '1'
          ;(entry.target as HTMLElement).style.transform = 'translateY(0)'
        }
      })
    })
    els.forEach((el) => {
      const h = el as HTMLElement
      h.style.opacity = '0'
      h.style.transform = 'translateY(20px)'
      h.style.transition = 'all 0.6s ease'
      observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('a[href^="#"]')
      if (!el) return
      const href = el.getAttribute('href')
      if (!href || href === '#') return
      const target = document.querySelector(href)
      if (target) {
        e.preventDefault()
        target.scrollIntoView({ behavior: 'smooth' })
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300" id="navbar">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
              <i className="fas fa-crown text-white text-sm" />
            </div>
            <div>
              <span className="font-display text-white font-bold text-xl">Elite BOT</span>
              <span className="text-xs text-yellow-300 ml-2">Premium Hotel</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#rooms" className="text-white/80 hover:text-white transition-colors text-sm font-medium">
              Rooms
            </a>
            <a href="#amenities" className="text-white/80 hover:text-white transition-colors text-sm font-medium">
              Amenities
            </a>
            <a href="#about" className="text-white/80 hover:text-white transition-colors text-sm font-medium">
              About
            </a>
            <Link to="/login" className="text-white/80 hover:text-white transition-colors text-sm font-medium">
              Sign In
            </Link>
            <Link to="/signup?role=guest" className="gold-btn text-sm px-5 py-2">
              Book Now
            </Link>
          </div>
          <button
            type="button"
            className="md:hidden text-white text-xl"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
          >
            <i className="fas fa-bars" />
          </button>
        </div>
        {mobileOpen ? (
          <div className="md:hidden px-6 pb-4 flex flex-col gap-3 bg-black/80">
            <a href="#rooms" className="text-white text-sm" onClick={() => setMobileOpen(false)}>
              Rooms
            </a>
            <a href="#amenities" className="text-white text-sm" onClick={() => setMobileOpen(false)}>
              Amenities
            </a>
            <a href="#about" className="text-white text-sm" onClick={() => setMobileOpen(false)}>
              About
            </a>
            <Link to="/login" className="text-white text-sm" onClick={() => setMobileOpen(false)}>
              Sign In
            </Link>
            <Link to="/signup?role=guest" className="gold-btn text-sm text-center" onClick={() => setMobileOpen(false)}>
              Book Now
            </Link>
          </div>
        ) : null}
      </nav>

      <div
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2C2C2C 40%, #3d2b1f 100%)' }}
      >
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 20% 50%, rgba(201,169,110,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(201,169,110,0.1) 0%, transparent 50%)'
            }}
          />
          <div
            className="absolute w-96 h-96 rounded-full"
            style={{ background: 'rgba(201,169,110,0.05)', top: -100, right: -100, animation: 'float 8s ease-in-out infinite' }}
          />
          <div
            className="absolute w-64 h-64 rounded-full"
            style={{ background: 'rgba(201,169,110,0.07)', bottom: -50, left: -50, animation: 'float 6s ease-in-out infinite reverse' }}
          />
        </div>
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'linear-gradient(rgba(201,169,110,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,169,110,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 animate-fade-in"
            style={{ background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)' }}
          >
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs font-semibold tracking-wider" style={{ color: '#C9A96E' }}>
              NOW ACCEPTING RESERVATIONS
            </span>
          </div>

          <h1 className="font-display text-6xl md:text-8xl font-bold text-white mb-4 animate-fade-in" style={{ lineHeight: 1.1 }}>
            Where Luxury
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #C9A96E, #E8D5B0, #C9A96E)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              Meets Comfort
            </span>
          </h1>

          <p className="text-white/60 text-xl mb-10 max-w-2xl mx-auto animate-fade-in">
            Experience unparalleled hospitality with Elite BOT — your intelligent hotel management companion for an extraordinary stay.
          </p>

          <div className="luxury-card p-6 max-w-4xl mx-auto animate-fade-in" style={{ background: 'rgba(255,255,255,0.95)' }}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Check In</label>
                <input type="date" className="input-field" defaultValue="2026-03-12" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Check Out</label>
                <input type="date" className="input-field" defaultValue="2026-03-16" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Guests</label>
                <select className="input-field" defaultValue="2 Guests">
                  <option>1 Guest</option>
                  <option>2 Guests</option>
                  <option>3 Guests</option>
                  <option>4+ Guests</option>
                </select>
              </div>
              <div>
                <Link to="/rooms" className="gold-btn w-full flex items-center justify-center gap-2 text-sm">
                  <i className="fas fa-search" /> Search Rooms
                </Link>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-8 mt-12 animate-fade-in">
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#C9A96E' }}>
                200+
              </p>
              <p className="text-white/50 text-sm">Luxury Rooms</p>
            </div>
            <div className="w-px bg-white/10 hidden md:block" />
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#C9A96E' }}>
                4.9★
              </p>
              <p className="text-white/50 text-sm">Guest Rating</p>
            </div>
            <div className="w-px bg-white/10 hidden md:block" />
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#C9A96E' }}>
                24/7
              </p>
              <p className="text-white/50 text-sm">AI Concierge</p>
            </div>
            <div className="w-px bg-white/10 hidden md:block" />
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#C9A96E' }}>
                50+
              </p>
              <p className="text-white/50 text-sm">Amenities</p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <i className="fas fa-chevron-down text-white/40" />
        </div>
      </div>

      <section id="rooms" className="py-20 px-6" style={{ background: 'var(--cream)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A96E' }}>
              Our Accommodations
            </span>
            <h2 className="font-display text-4xl font-bold mt-2 mb-4" style={{ color: 'var(--charcoal)' }}>
              Exquisite Room Selections
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              From cozy standard rooms to presidential suites, each space is crafted for ultimate comfort and elegance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roomTypes.map((r) => (
              <div key={r.type} className="room-card">
                <div
                  className="h-48 flex items-center justify-center text-7xl relative overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${r.color}15, ${r.color}30)` }}
                >
                  <span>{r.icon}</span>
                  <div className="absolute top-3 right-3">
                    <span className="badge" style={{ background: `${r.color}20`, color: r.color, fontSize: 11 }}>
                      From ${r.price}/night
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold mb-1">{r.type} Room</h3>
                  <p className="text-sm text-gray-500 mb-3">{r.desc}</p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {r.amenities.map((a) => (
                      <span key={a} className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                        {a}
                      </span>
                    ))}
                  </div>
                  <Link to="/rooms" className="gold-btn w-full block text-center text-sm">
                    View & Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="amenities" className="py-20 px-6" style={{ background: 'var(--charcoal)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A96E' }}>
              World-Class Facilities
            </span>
            <h2 className="font-display text-4xl font-bold mt-2 mb-4 text-white">Exceptional Amenities</h2>
            <p className="max-w-2xl mx-auto" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Everything you need for a perfect stay, all in one place.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {amenities.map((a) => (
              <div
                key={a.label}
                className="text-center p-4 rounded-xl cursor-pointer transition-all hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(201,169,110,0.1)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(201,169,110,0.15)'
                  e.currentTarget.style.borderColor = 'rgba(201,169,110,0.3)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                  e.currentTarget.style.borderColor = 'rgba(201,169,110,0.1)'
                }}
              >
                <div className="text-3xl mb-2">{a.icon}</div>
                <p className="text-white text-xs font-medium">{a.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6" style={{ background: 'var(--cream)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A96E' }}>
                Powered by AI
              </span>
              <h2 className="font-display text-4xl font-bold mt-2 mb-6" style={{ color: 'var(--charcoal)' }}>
                Meet Elite, Your AI Concierge
              </h2>
              <p className="text-gray-500 mb-6 text-lg">
                Elite is our intelligent 24/7 AI assistant that understands your needs, answers questions, and helps you get the most out of your stay.
              </p>

              <div className="space-y-4">
                {eliteFeatures.map((f) => (
                  <div key={f.title} className="flex gap-4 p-4 rounded-xl" style={{ background: 'white', border: '1px solid rgba(201,169,110,0.15)' }}>
                    <span className="text-2xl">{f.icon}</span>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: 'var(--charcoal)' }}>
                        {f.title}
                      </p>
                      <p className="text-xs text-gray-500">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button type="button" onClick={() => setEliteOpen(true)} className="gold-btn mt-8 gap-2 flex items-center">
                <i className="fas fa-robot" /> Chat with Elite Now
              </button>
            </div>

            <div className="relative">
              <div className="luxury-card p-6" style={{ background: 'white' }}>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b" style={{ borderColor: 'rgba(201,169,110,0.2)' }}>
                  <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                    <i className="fas fa-robot text-white text-sm" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Elite AI Concierge</p>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full" />
                      <p className="text-xs text-gray-500">Always online</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="chat-bubble-bot">
                    Welcome! I&apos;m Elite, your personal AI concierge. ✨ How can I help you today?
                  </div>
                  <div className="chat-bubble-user">What rooms are available this weekend?</div>
                  <div className="chat-bubble-bot">
                    We have several beautiful options available! 🌟 Our Deluxe Rooms with sea views start at $250/night, while our luxurious Suites with Jacuzzis are
                    available from $450/night. Shall I show you more details?
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse" />
                    <span>Elite is typing...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="py-20 px-6" style={{ background: 'white' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A96E' }}>
              Guest Reviews
            </span>
            <h2 className="font-display text-4xl font-bold mt-2" style={{ color: 'var(--charcoal)' }}>
              What Our Guests Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="luxury-card p-6">
                <div className="star-rating mb-3">{'★'.repeat(t.rating)}</div>
                <p className="text-gray-600 text-sm mb-4 italic">&quot;{t.text}&quot;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-white text-sm font-bold">
                    {t.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.stay}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6" style={{ background: 'var(--cream)' }}>
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-display text-3xl font-bold mb-3" style={{ color: 'var(--charcoal)' }}>
            Access the System
          </h2>
          <p className="text-gray-500 mb-10">Choose your portal to get started</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {portals.map((p) => (
              <Link key={p.role} to={p.href} className="luxury-card p-8 block text-center group">
                <div
                  className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-2xl transition-all group-hover:scale-110"
                  style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color}CC)` }}
                >
                  <i className={`fas ${p.icon}`} />
                </div>
                <h3 className="font-display text-xl font-bold mb-2">{p.role} Portal</h3>
                <p className="text-sm text-gray-500">{p.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-12 px-6" style={{ background: 'var(--charcoal)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
                <i className="fas fa-crown text-white text-sm" />
              </div>
              <div>
                <span className="font-display text-white font-bold text-lg">Elite BOT</span>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  Smart Hotel Management System
                </p>
              </div>
            </div>
            <div className="flex gap-6">
              <a href="#" className="text-white/40 hover:text-white/80 transition-colors text-sm">
                Privacy
              </a>
              <a href="#" className="text-white/40 hover:text-white/80 transition-colors text-sm">
                Terms
              </a>
              <a href="#" className="text-white/40 hover:text-white/80 transition-colors text-sm">
                Contact
              </a>
            </div>
            <p className="text-xs mt-4 md:mt-0" style={{ color: 'rgba(255,255,255,0.3)' }}>
              © 2026 Elite BOT. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {eliteOpen ? (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setEliteOpen(false)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-lg font-bold">Elite AI</h3>
              <button type="button" className="text-2xl text-gray-400" onClick={() => setEliteOpen(false)}>
                &times;
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">Use the floating Elite widget (bottom-right) for a full chat experience.</p>
            <button type="button" className="gold-btn w-full" onClick={() => setEliteOpen(false)}>
              OK
            </button>
          </div>
        </div>
      ) : null}

      <EliteFloatingChat />
    </>
  )
}
