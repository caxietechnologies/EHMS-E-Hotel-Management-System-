import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'

export const guestDashboard = (c: Context) => {
  const role = 'guest' as const

  const content = `
  <div class="flex">
    ${sidebar('My Dashboard', role)}
    
    <div class="main-content w-full">
      ${topBar('My Dashboard', 'Welcome back, James! 👋', role)}
      
      <div class="p-8">
        <!-- Welcome Banner -->
        <div class="rounded-2xl p-6 mb-8 relative overflow-hidden" style="background: linear-gradient(135deg, #2C2C2C 0%, #3d2b1f 100%);">
          <div class="absolute right-0 top-0 bottom-0 w-48 opacity-10" style="background: radial-gradient(circle, #C9A96E, transparent);"></div>
          <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider mb-1" style="color: #C9A96E;">Current Stay</p>
              <h3 class="font-display text-2xl font-bold text-white mb-1">Deluxe Sea View Room 201</h3>
              <p class="text-sm" style="color: rgba(255,255,255,0.6);">Check-in: Mar 10 → Check-out: Mar 14, 2026 · 4 nights</p>
              <div class="flex gap-3 mt-3">
                <span class="badge status-confirmed text-xs">✓ Confirmed</span>
                <span class="badge text-xs" style="background: rgba(201,169,110,0.2); color: #C9A96E;">Floor 2 · Ocean Wing</span>
              </div>
            </div>
            <div class="flex gap-3">
              <button onclick="showServiceModal()" class="gold-btn text-sm gap-2 flex items-center">
                <i class="fas fa-concierge-bell"></i> Request Service
              </button>
              <a href="${withRole('/chat', role)}" class="dark-btn text-sm flex items-center gap-2" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
                <i class="fas fa-comments text-white"></i> <span class="text-white">Chat</span>
              </a>
            </div>
          </div>
        </div>
        
        <!-- Stat Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          ${[
            { label: 'Nights Remaining', value: '2', icon: 'fa-moon', color: '#C9A96E', sub: 'Check-out Mar 14' },
            { label: 'Room Service', value: '3', icon: 'fa-utensils', color: '#10B981', sub: 'Orders this stay' },
            { label: 'Total Spend', value: '$720', icon: 'fa-credit-card', color: '#3B82F6', sub: 'Current booking' },
            { label: 'Loyalty Points', value: '2,840', icon: 'fa-star', color: '#F59E0B', sub: '+120 this stay' },
          ].map(s => `
            <div class="stat-card">
              <div class="flex items-start justify-between mb-3">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: ${s.color}15;">
                  <i class="fas ${s.icon} text-sm" style="color: ${s.color};"></i>
                </div>
              </div>
              <p class="text-2xl font-bold mb-0.5" style="color: var(--charcoal);">${s.value}</p>
              <p class="text-xs font-semibold text-gray-500">${s.label}</p>
              <p class="text-xs text-gray-400 mt-1">${s.sub}</p>
            </div>
          `).join('')}
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Upcoming Bookings -->
          <div class="lg:col-span-2">
            <div class="luxury-card p-6">
              <div class="flex items-center justify-between mb-5">
                <h3 class="font-display text-lg font-bold">My Reservations</h3>
                <a href="${withRole('/booking', role)}" class="text-sm font-medium" style="color: #C9A96E;">View All</a>
              </div>
              
              <div class="space-y-3">
                ${[
                  { id: 'ELT-A8X2K', room: 'Deluxe Room 201', dates: 'Mar 10 – Mar 14, 2026', nights: 4, amount: '$1,000', status: 'checked-in', type: 'Deluxe' },
                  { id: 'ELT-B3Y7M', room: 'Suite 301', dates: 'Apr 2 – Apr 5, 2026', nights: 3, amount: '$1,350', status: 'confirmed', type: 'Suite' },
                  { id: 'ELT-C9Z4N', room: 'Presidential Suite', dates: 'May 15 – May 20, 2026', nights: 5, amount: '$4,500', status: 'pending', type: 'Presidential' },
                ].map(b => `
                  <div class="flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-gray-50" style="border: 1px solid #F3F4F6;">
                    <div class="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                         style="background: ${b.type === 'Suite' || b.type === 'Presidential' ? 'rgba(201,169,110,0.15)' : 'rgba(59,130,246,0.1)'};">
                      ${b.type === 'Presidential' ? '👑' : b.type === 'Suite' ? '⭐' : '🛏'}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <p class="font-semibold text-sm">${b.room}</p>
                        <span class="badge ${b.status === 'checked-in' ? 'status-checked-in' : b.status === 'confirmed' ? 'status-confirmed' : 'status-pending'} text-xs">${b.status}</span>
                      </div>
                      <p class="text-xs text-gray-500 mt-0.5">${b.dates} · ${b.nights} nights · Ref: ${b.id}</p>
                    </div>
                    <div class="text-right flex-shrink-0">
                      <p class="font-bold text-sm">${b.amount}</p>
                      <button class="text-xs mt-1" style="color: #C9A96E;" onclick="showBookingDetails('${b.id}')">Details</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            
            <!-- Room Service History -->
            <div class="luxury-card p-6 mt-6">
              <div class="flex items-center justify-between mb-5">
                <h3 class="font-display text-lg font-bold">Service Requests</h3>
                <button onclick="showServiceModal()" class="gold-btn text-xs px-3 py-1.5">+ New Request</button>
              </div>
              
              <div class="space-y-3">
                ${[
                  { type: 'Room Service', desc: 'Dinner for 2 — Steak & Wine', time: 'Today 18:30', status: 'pending', icon: '🍽' },
                  { type: 'Housekeeping', desc: 'Extra pillows & towels', time: 'Today 14:00', status: 'completed', icon: '🛎' },
                  { type: 'Spa Appointment', desc: 'Full body massage — 60 min', time: 'Mar 11 10:00', status: 'confirmed', icon: '💆' },
                ].map(s => `
                  <div class="flex items-center gap-3 p-3 rounded-xl" style="background: #F9FAFB;">
                    <span class="text-xl">${s.icon}</span>
                    <div class="flex-1">
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-semibold">${s.type}</p>
                        <span class="badge text-xs ${s.status === 'completed' ? 'status-confirmed' : s.status === 'confirmed' ? 'status-checked-in' : 'status-pending'}">${s.status}</span>
                      </div>
                      <p class="text-xs text-gray-500">${s.desc} · ${s.time}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          
          <!-- Right Column -->
          <div class="space-y-6">
            <!-- Quick Actions -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Quick Actions</h3>
              <div class="grid grid-cols-2 gap-3">
                ${[
                  { icon: 'fa-utensils', label: 'Room Service',  color: '#F59E0B', action: "showServiceModal()" },
                  { icon: 'fa-broom',    label: 'Housekeeping',  color: '#10B981', action: "showServiceModal()" },
                  { icon: 'fa-car',      label: 'Airport Pickup',color: '#3B82F6', action: "showServiceModal()" },
                  { icon: 'fa-spa',      label: 'Spa Booking',   color: '#8B5CF6', action: "showServiceModal()" },
                  { icon: 'fa-comments', label: 'Chat Support',  color: '#C9A96E', action: "window.location='${withRole('/chat', role)}'" },
                  { icon: 'fa-bed',      label: 'Book Room',     color: '#EF4444', action: "window.location='${withRole('/rooms', role)}'" },
                ].map(a => `
                  <button onclick="${a.action}" class="p-3 rounded-xl text-center transition-all hover:scale-105 cursor-pointer border" style="background: ${a.color}10; border-color: ${a.color}20;">
                    <i class="fas ${a.icon} mb-2 text-lg block" style="color: ${a.color};"></i>
                    <span class="text-xs font-medium">${a.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            
            <!-- Room Info -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Room 201</h3>
              <div class="rounded-xl overflow-hidden mb-4 text-center py-8 text-5xl" style="background: linear-gradient(135deg, rgba(37,99,235,0.1), rgba(201,169,110,0.15));">
                🌊
              </div>
              <div class="space-y-2 text-sm">
                ${[
                  { label: 'Room Type', value: 'Deluxe Sea View' },
                  { label: 'Floor', value: '2nd Floor, Ocean Wing' },
                  { label: 'Size', value: '45 m² / 484 sq ft' },
                  { label: 'Bed Type', value: 'King Size Bed' },
                ].map(d => `
                  <div class="flex justify-between">
                    <span class="text-gray-500">${d.label}</span>
                    <span class="font-medium">${d.value}</span>
                  </div>
                `).join('')}
              </div>
              <div class="flex flex-wrap gap-1 mt-3">
                ${['WiFi', 'TV', 'Balcony', 'Mini Bar', 'Sea View', 'AC'].map(a => `
                  <span class="badge text-xs" style="background: rgba(201,169,110,0.1); color: #A0783A;">${a}</span>
                `).join('')}
              </div>
            </div>
            
            <!-- Notifications -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Notifications</h3>
              <div class="space-y-3">
                ${[
                  { icon: '🛎', text: 'Room service order confirmed for 18:30', time: '5 min ago', unread: true },
                  { icon: '✅', text: 'Check-in completed for Room 201', time: '2 hrs ago', unread: true },
                  { icon: '🎉', text: 'Welcome gift sent to your room!', time: '3 hrs ago', unread: false },
                ].map(n => `
                  <div class="flex gap-3 items-start ${n.unread ? '' : 'opacity-60'}">
                    <span class="text-lg">${n.icon}</span>
                    <div>
                      <p class="text-xs font-medium">${n.text}</p>
                      <p class="text-xs text-gray-400">${n.time}</p>
                    </div>
                    ${n.unread ? '<div class="w-2 h-2 rounded-full flex-shrink-0 mt-1" style="background: #C9A96E;"></div>' : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Service Request Modal -->
  <div id="serviceModal" class="modal-overlay" style="display:none;">
    <div class="modal-content">
      <div class="flex items-center justify-between mb-6">
        <h3 class="font-display text-xl font-bold">Request a Service</h3>
        <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
      </div>
      
      <div class="grid grid-cols-2 gap-3 mb-6">
        ${[
          { icon: '🍽', label: 'Room Service' },
          { icon: '🛎', label: 'Housekeeping' },
          { icon: '💆', label: 'Spa & Wellness' },
          { icon: '✈', label: 'Airport Pickup' },
          { icon: '🚗', label: 'Car Service' },
          { icon: '🌹', label: 'Special Request' },
        ].map(s => `
          <button onclick="selectService(this, '${s.label}')" 
                  class="service-opt p-3 rounded-xl border text-center transition-all hover:scale-105"
                  style="border-color: #E5E7EB;">
            <div class="text-2xl mb-1">${s.icon}</div>
            <p class="text-xs font-medium">${s.label}</p>
          </button>
        `).join('')}
      </div>
      
      <textarea id="serviceDesc" placeholder="Please describe your request..." class="input-field mb-4" rows="3" style="resize: none;"></textarea>
      
      <div class="grid grid-cols-2 gap-3">
        <input type="time" class="input-field" value="18:00">
        <select class="input-field">
          <option>ASAP</option>
          <option>Within 30 min</option>
          <option>Scheduled</option>
        </select>
      </div>
      
      <button onclick="submitService()" class="gold-btn w-full mt-5 flex items-center justify-center gap-2">
        <i class="fas fa-paper-plane"></i> Submit Request
      </button>
    </div>
  </div>
  
  ${eliteFloatingChat()}
  ${toastScript()}
  `
  
  const scripts = `
  <script>
    function showServiceModal() {
      document.getElementById('serviceModal').style.display = 'flex';
    }
    
    function closeModal() {
      document.getElementById('serviceModal').style.display = 'none';
    }
    
    function selectService(btn, name) {
      document.querySelectorAll('.service-opt').forEach(b => {
        b.style.borderColor = '#E5E7EB';
        b.style.background = 'white';
      });
      btn.style.borderColor = '#C9A96E';
      btn.style.background = 'rgba(201,169,110,0.1)';
    }
    
    async function submitService() {
      const desc = document.getElementById('serviceDesc').value;
      const btn = event.target.closest('button');
      btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Submitting...';
      btn.disabled = true;
      try {
        await axios.post('/api/service-requests', {
          guestName: 'James Richardson',
          room: '201',
          type: 'Room Service',
          description: desc || 'General service request',
          scheduledTime: 'ASAP',
          priority: 'normal'
        });
        btn.innerHTML = '<i class="fas fa-check mr-2"></i> Request Submitted!';
        btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
        showToast('Service request submitted successfully!', 'success');
        setTimeout(() => closeModal(), 1500);
      } catch(e) {
        btn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i> Submit Request';
        btn.disabled = false;
        showToast('Failed to submit request. Please try again.', 'error');
      }
    }
    
    function showBookingDetails(id) {
      showToast('Booking ref: ' + id + ' — View full details in the Bookings page.', 'info');
    }
  </script>
  `
  
  return c.html(layout('My Dashboard', content, scripts))
}
