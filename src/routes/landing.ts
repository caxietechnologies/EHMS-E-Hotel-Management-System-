import type { Context } from 'hono'
import { layout, eliteFloatingChat } from './layout'

export const landingPage = (c: Context) => {
  const content = `
  <!-- Navigation -->
  <nav class="fixed top-0 left-0 right-0 z-50 transition-all duration-300" id="navbar">
    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
          <i class="fas fa-crown text-white text-sm"></i>
        </div>
        <div>
          <span class="font-display text-white font-bold text-xl">Elite BOT</span>
          <span class="text-xs text-yellow-300 ml-2">Premium Hotel</span>
        </div>
      </div>
      <div class="hidden md:flex items-center gap-8">
        <a href="#rooms" class="text-white/80 hover:text-white transition-colors text-sm font-medium">Rooms</a>
        <a href="#amenities" class="text-white/80 hover:text-white transition-colors text-sm font-medium">Amenities</a>
        <a href="#about" class="text-white/80 hover:text-white transition-colors text-sm font-medium">About</a>
        <a href="/login" class="text-white/80 hover:text-white transition-colors text-sm font-medium">Sign In</a>
        <a href="/signup" class="gold-btn text-sm px-5 py-2">Book Now</a>
      </div>
      <button class="md:hidden text-white text-xl" onclick="toggleMobileMenu()">
        <i class="fas fa-bars"></i>
      </button>
    </div>
  </nav>

  <!-- Hero Section -->
  <div class="relative min-h-screen flex items-center justify-center overflow-hidden" 
       style="background: linear-gradient(135deg, #1a1a1a 0%, #2C2C2C 40%, #3d2b1f 100%);">
    
    <!-- Animated background -->
    <div class="absolute inset-0">
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 20% 50%, rgba(201,169,110,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(201,169,110,0.1) 0%, transparent 50%);"></div>
      <!-- Animated orbs -->
      <div class="absolute w-96 h-96 rounded-full" style="background: rgba(201,169,110,0.05); top: -100px; right: -100px; animation: float 8s ease-in-out infinite;"></div>
      <div class="absolute w-64 h-64 rounded-full" style="background: rgba(201,169,110,0.07); bottom: -50px; left: -50px; animation: float 6s ease-in-out infinite reverse;"></div>
    </div>
    
    <!-- Gold grid pattern -->
    <div class="absolute inset-0 opacity-5" style="background-image: linear-gradient(rgba(201,169,110,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,169,110,0.5) 1px, transparent 1px); background-size: 60px 60px;"></div>
    
    <div class="relative z-10 text-center px-6 max-w-5xl mx-auto">
      <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 animate-fade-in" style="background: rgba(201,169,110,0.15); border: 1px solid rgba(201,169,110,0.3);">
        <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span class="text-xs font-semibold tracking-wider" style="color: #C9A96E;">NOW ACCEPTING RESERVATIONS</span>
      </div>
      
      <h1 class="font-display text-6xl md:text-8xl font-bold text-white mb-4 animate-fade-in" style="line-height: 1.1;">
        Where Luxury
        <br>
        <span style="background: linear-gradient(135deg, #C9A96E, #E8D5B0, #C9A96E); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">Meets Comfort</span>
      </h1>
      
      <p class="text-white/60 text-xl mb-10 max-w-2xl mx-auto animate-fade-in">
        Experience unparalleled hospitality with Elite BOT — your intelligent hotel management companion for an extraordinary stay.
      </p>
      
      <!-- Booking Widget -->
      <div class="luxury-card p-6 max-w-4xl mx-auto animate-fade-in" style="background: rgba(255,255,255,0.95);">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Check In</label>
            <input type="date" class="input-field" id="checkIn" value="2026-03-12">
          </div>
          <div>
            <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Check Out</label>
            <input type="date" class="input-field" id="checkOut" value="2026-03-16">
          </div>
          <div>
            <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Guests</label>
            <select class="input-field">
              <option>1 Guest</option>
              <option selected>2 Guests</option>
              <option>3 Guests</option>
              <option>4+ Guests</option>
            </select>
          </div>
          <div>
            <a href="/rooms" class="gold-btn w-full flex items-center justify-center gap-2 text-sm">
              <i class="fas fa-search"></i> Search Rooms
            </a>
          </div>
        </div>
      </div>
      
      <!-- Quick stats -->
      <div class="flex flex-wrap justify-center gap-8 mt-12 animate-fade-in">
        <div class="text-center">
          <p class="text-3xl font-bold" style="color: #C9A96E;">200+</p>
          <p class="text-white/50 text-sm">Luxury Rooms</p>
        </div>
        <div class="w-px bg-white/10 hidden md:block"></div>
        <div class="text-center">
          <p class="text-3xl font-bold" style="color: #C9A96E;">4.9★</p>
          <p class="text-white/50 text-sm">Guest Rating</p>
        </div>
        <div class="w-px bg-white/10 hidden md:block"></div>
        <div class="text-center">
          <p class="text-3xl font-bold" style="color: #C9A96E;">24/7</p>
          <p class="text-white/50 text-sm">AI Concierge</p>
        </div>
        <div class="w-px bg-white/10 hidden md:block"></div>
        <div class="text-center">
          <p class="text-3xl font-bold" style="color: #C9A96E;">50+</p>
          <p class="text-white/50 text-sm">Amenities</p>
        </div>
      </div>
    </div>
    
    <!-- Scroll indicator -->
    <div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
      <i class="fas fa-chevron-down text-white/40"></i>
    </div>
  </div>

  <!-- Room Types Section -->
  <section id="rooms" class="py-20 px-6" style="background: var(--cream);">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-16">
        <span class="text-xs font-bold uppercase tracking-widest" style="color: #C9A96E;">Our Accommodations</span>
        <h2 class="font-display text-4xl font-bold mt-2 mb-4" style="color: var(--charcoal);">Exquisite Room Selections</h2>
        <p class="text-gray-500 max-w-2xl mx-auto">From cozy standard rooms to presidential suites, each space is crafted for ultimate comfort and elegance.</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        ${[
          { type: 'Standard', price: 150, icon: '🛏', color: '#6B7280', desc: 'Cozy & comfortable', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'] },
          { type: 'Deluxe', price: 250, icon: '🌊', color: '#2563EB', desc: 'Sea view balcony', amenities: ['WiFi', 'TV', 'AC', 'Balcony', 'Sea View'] },
          { type: 'Suite', price: 450, icon: '⭐', color: '#C9A96E', desc: 'Jacuzzi & lounge', amenities: ['WiFi', 'TV', 'AC', 'Jacuzzi', 'Living Room'] },
          { type: 'Presidential', price: 900, icon: '👑', color: '#7C3AED', desc: 'Ultimate luxury', amenities: ['WiFi', 'Pool', 'Butler', 'Jacuzzi', 'Sea View'] },
        ].map(r => `
          <div class="room-card">
            <div class="h-48 flex items-center justify-center text-7xl relative overflow-hidden" 
                 style="background: linear-gradient(135deg, ${r.color}15, ${r.color}30);">
              <span>${r.icon}</span>
              <div class="absolute top-3 right-3">
                <span class="badge" style="background: ${r.color}20; color: ${r.color}; font-size: 11px;">
                  From $${r.price}/night
                </span>
              </div>
            </div>
            <div class="p-5">
              <h3 class="font-display text-lg font-bold mb-1">${r.type} Room</h3>
              <p class="text-sm text-gray-500 mb-3">${r.desc}</p>
              <div class="flex flex-wrap gap-1 mb-4">
                ${r.amenities.map(a => `<span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">${a}</span>`).join('')}
              </div>
              <a href="/rooms" class="gold-btn w-full block text-center text-sm">View & Book</a>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- Amenities Section -->
  <section id="amenities" class="py-20 px-6" style="background: var(--charcoal);">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-16">
        <span class="text-xs font-bold uppercase tracking-widest" style="color: #C9A96E;">World-Class Facilities</span>
        <h2 class="font-display text-4xl font-bold mt-2 mb-4 text-white">Exceptional Amenities</h2>
        <p class="max-w-2xl mx-auto" style="color: rgba(255,255,255,0.5);">Everything you need for a perfect stay, all in one place.</p>
      </div>
      
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        ${[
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
          { icon: '🤖', label: 'AI Assistant' },
        ].map(a => `
          <div class="text-center p-4 rounded-xl cursor-pointer transition-all hover:scale-105" 
               style="background: rgba(255,255,255,0.05); border: 1px solid rgba(201,169,110,0.1);"
               onmouseenter="this.style.background='rgba(201,169,110,0.15)'; this.style.borderColor='rgba(201,169,110,0.3)'"
               onmouseleave="this.style.background='rgba(255,255,255,0.05)'; this.style.borderColor='rgba(201,169,110,0.1)'">
            <div class="text-3xl mb-2">${a.icon}</div>
            <p class="text-white text-xs font-medium">${a.label}</p>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- Elite AI Section -->
  <section class="py-20 px-6" style="background: var(--cream);">
    <div class="max-w-7xl mx-auto">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest" style="color: #C9A96E;">Powered by AI</span>
          <h2 class="font-display text-4xl font-bold mt-2 mb-6" style="color: var(--charcoal);">Meet Elite, Your AI Concierge</h2>
          <p class="text-gray-500 mb-6 text-lg">Elite is our intelligent 24/7 AI assistant that understands your needs, answers questions, and helps you get the most out of your stay.</p>
          
          <div class="space-y-4">
            ${[
              { icon: '🗣', title: 'Natural Conversations', desc: 'Chat in plain English — Elite understands context and nuance' },
              { icon: '⚡', title: 'Instant Responses', desc: 'Get answers in seconds, any time of day or night' },
              { icon: '🎯', title: 'Personalized Service', desc: 'Elite remembers your preferences for a tailored experience' },
            ].map(f => `
              <div class="flex gap-4 p-4 rounded-xl" style="background: white; border: 1px solid rgba(201,169,110,0.15);">
                <span class="text-2xl">${f.icon}</span>
                <div>
                  <p class="font-semibold text-sm" style="color: var(--charcoal);">${f.title}</p>
                  <p class="text-xs text-gray-500">${f.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
          
          <button onclick="toggleEliteChat()" class="gold-btn mt-8 gap-2 flex items-center">
            <i class="fas fa-robot"></i> Chat with Elite Now
          </button>
        </div>
        
        <div class="relative">
          <div class="luxury-card p-6" style="background: white;">
            <div class="flex items-center gap-3 mb-4 pb-4 border-b" style="border-color: rgba(201,169,110,0.2);">
              <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                <i class="fas fa-robot text-white text-sm"></i>
              </div>
              <div>
                <p class="font-semibold text-sm">Elite AI Concierge</p>
                <div class="flex items-center gap-1">
                  <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                  <p class="text-xs text-gray-500">Always online</p>
                </div>
              </div>
            </div>
            
            <div class="space-y-3">
              <div class="chat-bubble-bot">Welcome! I'm Elite, your personal AI concierge. ✨ How can I help you today?</div>
              <div class="chat-bubble-user">What rooms are available this weekend?</div>
              <div class="chat-bubble-bot">We have several beautiful options available! 🌟 Our Deluxe Rooms with sea views start at $250/night, while our luxurious Suites with Jacuzzis are available from $450/night. Shall I show you more details?</div>
              <div class="flex items-center gap-1 text-xs text-gray-400">
                <div class="w-2 h-2 bg-gray-300 rounded-full animate-pulse"></div>
                <span>Elite is typing...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Testimonials -->
  <section id="about" class="py-20 px-6" style="background: white;">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-16">
        <span class="text-xs font-bold uppercase tracking-widest" style="color: #C9A96E;">Guest Reviews</span>
        <h2 class="font-display text-4xl font-bold mt-2" style="color: var(--charcoal);">What Our Guests Say</h2>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        ${[
          { name: 'Sarah Johnson', stay: 'Presidential Suite', rating: 5, text: 'The Elite BOT system made everything seamless. From booking to checkout, the AI assistant was incredibly helpful and responsive. Truly a 5-star experience!' },
          { name: 'Marcus Williams', stay: 'Deluxe Room', rating: 5, text: 'The room management system is top-notch. I loved being able to request services directly through the app. The Elite AI even remembered my breakfast preferences!' },
          { name: 'Amara Osei', stay: 'Suite', rating: 5, text: 'Absolutely stunning experience. The Elite BOT platform is intuitive and the hotel staff were always just a message away. Will definitely be returning!' },
        ].map(t => `
          <div class="luxury-card p-6">
            <div class="star-rating mb-3">
              ${'★'.repeat(t.rating)}
            </div>
            <p class="text-gray-600 text-sm mb-4 italic">"${t.text}"</p>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-white text-sm font-bold">
                ${t.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p class="font-semibold text-sm">${t.name}</p>
                <p class="text-xs text-gray-400">${t.stay}</p>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- Portal Selector -->
  <section class="py-20 px-6" style="background: var(--cream);">
    <div class="max-w-5xl mx-auto text-center">
      <h2 class="font-display text-3xl font-bold mb-3" style="color: var(--charcoal);">Access the System</h2>
      <p class="text-gray-500 mb-10">Choose your portal to get started</p>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        ${[
          { role: 'Guest', href: '/login?role=guest', icon: 'fa-user', desc: 'Browse rooms, make bookings & manage your stay', color: '#C9A96E' },
          { role: 'Front Desk', href: '/login?role=staff', icon: 'fa-concierge-bell', desc: 'Check-ins, room management & guest services', color: '#2563EB' },
          { role: 'Administrator', href: '/login?role=admin', icon: 'fa-chart-line', desc: 'Analytics, staff management & hotel operations', color: '#7C3AED' },
        ].map(p => `
          <a href="${p.href}" class="luxury-card p-8 block text-center group">
            <div class="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-2xl transition-all group-hover:scale-110" 
                 style="background: linear-gradient(135deg, ${p.color}, ${p.color}CC);">
              <i class="fas ${p.icon}"></i>
            </div>
            <h3 class="font-display text-xl font-bold mb-2">${p.role} Portal</h3>
            <p class="text-sm text-gray-500">${p.desc}</p>
          </a>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="py-12 px-6" style="background: var(--charcoal);">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col md:flex-row items-center justify-between">
        <div class="flex items-center gap-3 mb-4 md:mb-0">
          <div class="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
            <i class="fas fa-crown text-white text-sm"></i>
          </div>
          <div>
            <span class="font-display text-white font-bold text-lg">Elite BOT</span>
            <p class="text-xs" style="color: rgba(255,255,255,0.4);">Smart Hotel Management System</p>
          </div>
        </div>
        <div class="flex gap-6">
          <a href="#" class="text-white/40 hover:text-white/80 transition-colors text-sm">Privacy</a>
          <a href="#" class="text-white/40 hover:text-white/80 transition-colors text-sm">Terms</a>
          <a href="#" class="text-white/40 hover:text-white/80 transition-colors text-sm">Contact</a>
        </div>
        <p class="text-xs mt-4 md:mt-0" style="color: rgba(255,255,255,0.3);">© 2026 Elite BOT. All rights reserved.</p>
      </div>
    </div>
  </footer>

  ${eliteFloatingChat()}
  `
  
  const scripts = `
  <script>
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
      const nav = document.getElementById('navbar');
      if (window.scrollY > 50) {
        nav.style.background = 'rgba(44, 44, 44, 0.95)';
        nav.style.backdropFilter = 'blur(12px)';
        nav.style.borderBottom = '1px solid rgba(201,169,110,0.2)';
      } else {
        nav.style.background = 'transparent';
        nav.style.backdropFilter = 'none';
        nav.style.borderBottom = 'none';
      }
    });
    
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });
    
    // Animation on scroll
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    });
    
    document.querySelectorAll('.room-card, .luxury-card, .stat-card').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'all 0.6s ease';
      observer.observe(el);
    });
    
    // Float animation handled via CSS
  </script>
  `
  
  return c.html(layout('Welcome to Elite BOT - Luxury Hotel Management', content, scripts))
}
