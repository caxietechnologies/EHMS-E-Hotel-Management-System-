import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'

export const frontdeskDashboard = (c: Context) => {
  const role = 'staff' as const

  const content = `
  <div class="flex">
    ${sidebar('Front Desk', role)}
    
    <div class="main-content w-full">
      ${topBar('Front Desk', 'Monday, March 10, 2026', role)}
      
      <div class="p-8">
        <!-- Today's Stats -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          ${[
            { label: "Today's Check-ins", value: '8', icon: 'fa-sign-in-alt', color: '#10B981', sub: '3 pending arrival', change: '+2' },
            { label: "Today's Check-outs", value: '5', icon: 'fa-sign-out-alt', color: '#EF4444', sub: '2 checked out', change: '-' },
            { label: 'Rooms Occupied', value: '24', icon: 'fa-bed', color: '#3B82F6', sub: 'of 40 total rooms', change: '60%' },
            { label: 'Pending Requests', value: '6', icon: 'fa-bell', color: '#F59E0B', sub: '2 urgent', change: '!' },
          ].map(s => `
            <div class="stat-card relative overflow-hidden">
              <div class="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-6 translate-x-6" 
                   style="background: ${s.color}08;"></div>
              <div class="flex items-start justify-between mb-3">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: ${s.color}15;">
                  <i class="fas ${s.icon} text-sm" style="color: ${s.color};"></i>
                </div>
                <span class="text-xs font-bold px-2 py-1 rounded-full" style="background: ${s.color}15; color: ${s.color};">${s.change}</span>
              </div>
              <p class="text-2xl font-bold mb-0.5">${s.value}</p>
              <p class="text-xs font-semibold text-gray-500">${s.label}</p>
              <p class="text-xs text-gray-400 mt-1">${s.sub}</p>
            </div>
          `).join('')}
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Check-in/out Queue -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Today's Arrivals -->
            <div class="luxury-card p-6">
              <div class="flex items-center justify-between mb-5">
                <div>
                  <h3 class="font-display text-lg font-bold">Today's Arrivals</h3>
                  <p class="text-xs text-gray-500 mt-0.5">Expected check-ins for March 10</p>
                </div>
                <div class="flex gap-2">
                  <button class="tab-btn active text-xs" id="tab-arrivals" onclick="switchTab('arrivals')">Arrivals</button>
                  <button class="tab-btn text-xs" id="tab-departures" onclick="switchTab('departures')">Departures</button>
                </div>
              </div>
              
              <div id="arrivals-panel">
                <div class="space-y-3">
                  ${[
                    { name: 'Emma Thompson', room: '401', type: 'Presidential Suite', time: '14:00', nights: 4, amount: '$3,600' },
                    { name: 'William Chen', room: '101', type: 'Standard Room', time: '15:30', nights: 3, amount: '$450' },
                    { name: 'Isabella Brown', room: '203', type: 'Deluxe Room', time: '16:00', nights: 2, amount: '$500' },
                    { name: 'Liam Wilson', room: '302', type: 'Suite', time: '18:00', nights: 5, amount: '$2,250' },
                  ].map(g => `
                    <div class="flex items-center gap-4 p-4 rounded-xl border transition-all hover:shadow-sm" style="border-color: #F3F4F6;">
                      <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        ${g.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="font-semibold text-sm">${g.name}</p>
                        <p class="text-xs text-gray-500">Room ${g.room} · ${g.type} · ${g.nights} nights · ETA ${g.time}</p>
                      </div>
                      <div class="text-right">
                        <p class="text-sm font-bold">${g.amount}</p>
                        <button onclick="checkInGuest('${g.name}', '${g.room}')" 
                                class="mt-1 text-xs px-3 py-1 rounded-lg font-medium cursor-pointer transition-all hover:opacity-80"
                                style="background: rgba(16,185,129,0.1); color: #059669; border: 1px solid rgba(16,185,129,0.2);">
                          Check In
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
              
              <div id="departures-panel" style="display:none;">
                <div class="space-y-3">
                  ${[
                    { name: 'James Richardson', room: '201', type: 'Deluxe Room', time: '11:00', nights: 4, amount: '$1,000' },
                    { name: 'Sofia Martinez', room: '301', type: 'Suite', time: '11:00', nights: 2, amount: '$900' },
                    { name: 'Oliver Brown', room: '102', type: 'Standard Room', time: '10:30', nights: 2, amount: '$300' },
                  ].map(g => `
                    <div class="flex items-center gap-4 p-4 rounded-xl border" style="border-color: #F3F4F6;">
                      <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0" 
                           style="background: rgba(239,68,68,0.1); color: #EF4444;">
                        ${g.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="font-semibold text-sm">${g.name}</p>
                        <p class="text-xs text-gray-500">Room ${g.room} · ${g.type} · Due ${g.time}</p>
                      </div>
                      <div class="text-right">
                        <p class="text-sm font-bold">${g.amount}</p>
                        <button onclick="checkOutGuest('${g.name}', '${g.room}')"
                                class="mt-1 text-xs px-3 py-1 rounded-lg font-medium cursor-pointer"
                                style="background: rgba(239,68,68,0.1); color: #EF4444; border: 1px solid rgba(239,68,68,0.2);">
                          Check Out
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
            
            <!-- Room Status Grid -->
            <div class="luxury-card p-6">
              <div class="flex items-center justify-between mb-5">
                <h3 class="font-display text-lg font-bold">Room Status Map</h3>
                <div class="flex gap-3 text-xs flex-wrap">
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded inline-block" style="background:#10B981;"></span> Available</span>
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded inline-block" style="background:#EF4444;"></span> Occupied</span>
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded inline-block" style="background:#F59E0B;"></span> Cleaning</span>
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded inline-block" style="background:#8B5CF6;"></span> Maintenance</span>
                </div>
              </div>
              
              <div class="grid grid-cols-5 md:grid-cols-8 gap-2">
                ${[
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
                  { num: '403', status: 'cleaning' },
                ].map(r => `
                  <div class="rounded-lg p-2 text-center cursor-pointer transition-all hover:scale-110"
                       style="background: rgba(0,0,0,0.03); border: 1px solid #E5E7EB;"
                       onclick="updateRoomStatus('${r.num}')">
                    <p class="text-xs font-bold">${r.num}</p>
                    <div class="w-3 h-3 rounded-full mx-auto mt-1" style="background: ${r.status === 'available' ? '#10B981' : r.status === 'occupied' ? '#EF4444' : r.status === 'cleaning' ? '#F59E0B' : '#8B5CF6'};"></div>
                  </div>
                `).join('')}
              </div>
            </div>
            
            <!-- Service Requests -->
            <div class="luxury-card p-6">
              <div class="flex items-center justify-between mb-5">
                <h3 class="font-display text-lg font-bold">Guest Service Requests</h3>
                <span class="badge status-pending text-xs">6 Active</span>
              </div>
              
              <div class="space-y-3" id="serviceRequestsList">
                ${[
                  { guest: 'James Richardson', room: '201', type: 'Room Service', desc: 'Dinner for 2 — Steak & Lobster', time: '18:30', priority: 'high', status: 'pending' },
                  { guest: 'Sofia Martinez', room: '301', type: 'Housekeeping', desc: 'Extra towels & pillows needed', time: '14:00', priority: 'medium', status: 'in-progress' },
                  { guest: 'Oliver Brown', room: '102', type: 'Maintenance', desc: 'AC not cooling properly', time: 'ASAP', priority: 'urgent', status: 'pending' },
                  { guest: 'Emma Thompson', room: '401', type: 'Concierge', desc: 'Restaurant reservation for 3 guests', time: '20:00', priority: 'low', status: 'confirmed' },
                ].map((r, i) => `
                  <div class="flex items-start gap-3 p-3 rounded-xl ${r.priority === 'urgent' ? 'border-l-4' : ''}" 
                       style="background: ${r.priority === 'urgent' ? 'rgba(239,68,68,0.05)' : '#F9FAFB'}; ${r.priority === 'urgent' ? 'border-left-color: #EF4444;' : ''}">
                    <div class="flex-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <p class="text-sm font-semibold">${r.guest}</p>
                        <span class="text-xs text-gray-400">Room ${r.room}</span>
                        <span class="badge text-xs ${r.priority === 'urgent' ? 'status-occupied' : r.priority === 'high' ? 'status-pending' : 'status-checked-in'}">${r.priority}</span>
                        <span class="badge text-xs ${r.status === 'pending' ? 'status-pending' : r.status === 'in-progress' ? 'status-checked-in' : 'status-confirmed'}">${r.status}</span>
                      </div>
                      <p class="text-xs text-gray-600 mt-1">${r.type}: ${r.desc}</p>
                      <p class="text-xs text-gray-400 mt-0.5">⏰ ${r.time}</p>
                    </div>
                    <button onclick="assignRequest(this, ${i + 1})" 
                            class="text-xs px-3 py-1 rounded-lg font-medium flex-shrink-0 cursor-pointer"
                            style="background: rgba(201,169,110,0.1); color: #A0783A; border: 1px solid rgba(201,169,110,0.2);">
                      Assign
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          
          <!-- Right Panel -->
          <div class="space-y-6">
            <!-- Housekeeping Quick Status -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Housekeeping</h3>
              <div class="space-y-2 mb-4">
                ${[
                  { label: 'Rooms to Clean', value: 8, color: '#F59E0B', total: 18 },
                  { label: 'In Progress', value: 3, color: '#3B82F6', total: 18 },
                  { label: 'Completed', value: 7, color: '#10B981', total: 18 },
                ].map(h => `
                  <div class="flex items-center justify-between text-sm mb-1">
                    <span class="text-gray-600">${h.label}</span>
                    <span class="font-bold" style="color: ${h.color};">${h.value}</span>
                  </div>
                  <div class="progress-bar mb-3">
                    <div class="progress-fill" style="width: ${(h.value/h.total)*100}%; background: ${h.color};"></div>
                  </div>
                `).join('')}
              </div>
              <a href="${withRole('/housekeeping', role)}" class="gold-btn w-full block text-center text-sm">Manage Housekeeping</a>
            </div>
            
            <!-- Reservations Link -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Reservations</h3>
              <div class="space-y-2 text-sm mb-4">
                <div class="flex justify-between"><span class="text-gray-500">Today's arrivals</span><span class="font-bold text-green-600">8</span></div>
                <div class="flex justify-between"><span class="text-gray-500">Today's departures</span><span class="font-bold text-red-500">5</span></div>
                <div class="flex justify-between"><span class="text-gray-500">In-house guests</span><span class="font-bold">24</span></div>
              </div>
              <a href="${withRole('/booking', role)}" class="gold-btn w-full block text-center text-sm">View All Reservations</a>
            </div>
            
            <!-- Staff on Duty -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Staff On Duty</h3>
              <div class="space-y-3">
                ${[
                  { name: 'Maria Santos', role: 'Housekeeper', status: 'active', rooms: 3 },
                  { name: 'David Kim', role: 'Bellhop', status: 'active', rooms: '-' },
                  { name: 'Sarah Johnson', role: 'Concierge', status: 'active', rooms: '-' },
                  { name: 'Tom Williams', role: 'Maintenance', status: 'busy', rooms: 1 },
                ].map(s => `
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                         style="background: ${s.status === 'active' ? 'linear-gradient(135deg, #10B981, #059669)' : 'linear-gradient(135deg, #F59E0B, #D97706)'};">
                      ${s.name.split(' ').map(n=>n[0]).join('')}
                    </div>
                    <div class="flex-1">
                      <p class="text-sm font-semibold">${s.name}</p>
                      <p class="text-xs text-gray-400">${s.role}</p>
                    </div>
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium" 
                          style="background: ${s.status === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)'}; color: ${s.status === 'active' ? '#059669' : '#D97706'};">
                      ${s.status}
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>
            
            <!-- Quick Add Guest -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Walk-in Check-in</h3>
              <div class="space-y-3">
                <input type="text" id="walkinName" placeholder="Guest name" class="input-field text-sm">
                <select id="walkinRoom" class="input-field text-sm">
                  <option>Select Room...</option>
                  <option value="101">101 - Standard (Available)</option>
                  <option value="103">103 - Standard (Available)</option>
                  <option value="204">204 - Deluxe (Available)</option>
                  <option value="301">301 - Suite (Available)</option>
                </select>
                <div class="grid grid-cols-2 gap-2">
                  <input type="date" id="walkinCI" class="input-field text-sm" value="2026-03-10">
                  <input type="date" id="walkinCO" class="input-field text-sm" value="2026-03-12">
                </div>
                <button onclick="quickCheckin()" class="gold-btn w-full text-sm flex items-center justify-center gap-2">
                  <i class="fas fa-user-check"></i> Quick Check-in
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Check-in Modal -->
  <div id="checkinModal" class="modal-overlay" style="display:none;">
    <div class="modal-content">
      <div class="flex items-center gap-3 mb-5">
        <div class="w-12 h-12 rounded-full flex items-center justify-center" style="background: rgba(16,185,129,0.1);">
          <i class="fas fa-user-check text-green-500 text-xl"></i>
        </div>
        <div>
          <h3 class="font-display text-xl font-bold">Guest Check-in</h3>
          <p id="checkinGuestName" class="text-sm text-gray-500"></p>
        </div>
      </div>
      
      <div class="space-y-3 mb-5">
        <div class="p-3 rounded-xl" style="background: rgba(16,185,129,0.05); border: 1px solid rgba(16,185,129,0.2);">
          <p class="text-sm font-semibold text-green-800" id="checkinRoomInfo"></p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs text-gray-500 block mb-1">ID Document</label>
            <select class="input-field text-sm">
              <option>Passport</option>
              <option>Driver's License</option>
              <option>National ID</option>
            </select>
          </div>
          <div>
            <label class="text-xs text-gray-500 block mb-1">Payment</label>
            <select class="input-field text-sm">
              <option>Credit Card</option>
              <option>Cash</option>
              <option>Pre-paid</option>
            </select>
          </div>
        </div>
        <textarea placeholder="Special requests or notes..." class="input-field text-sm" rows="2" style="resize:none;"></textarea>
      </div>
      
      <div class="flex gap-3">
        <button onclick="document.getElementById('checkinModal').style.display='none'" class="flex-1 py-3 rounded-xl border font-medium text-sm" style="border-color: #E5E7EB;">
          Cancel
        </button>
        <button onclick="confirmCheckin()" class="flex-1 py-3 rounded-xl font-semibold text-sm text-white" style="background: linear-gradient(135deg, #10B981, #059669);">
          ✓ Confirm Check-in
        </button>
      </div>
    </div>
  </div>
  
  ${eliteFloatingChat()}
  ${toastScript()}
  `
  
  const scripts = `
  <script>
    function switchTab(tab) {
      const arrivals = document.getElementById('arrivals-panel');
      const departures = document.getElementById('departures-panel');
      const tA = document.getElementById('tab-arrivals');
      const tD = document.getElementById('tab-departures');
      
      if (tab === 'arrivals') {
        arrivals.style.display = 'block';
        departures.style.display = 'none';
        tA.classList.add('active');
        tD.classList.remove('active');
      } else {
        arrivals.style.display = 'none';
        departures.style.display = 'block';
        tA.classList.remove('active');
        tD.classList.add('active');
      }
    }
    
    function checkInGuest(name, room) {
      document.getElementById('checkinGuestName').textContent = name;
      document.getElementById('checkinRoomInfo').textContent = 'Room ' + room + ' — Ready for check-in';
      document.getElementById('checkinModal').style.display = 'flex';
    }
    
    function confirmCheckin() {
      const btn = event.target.closest('button');
      btn.innerHTML = '<i class="fas fa-check mr-2"></i> Checked In!';
      btn.style.background = 'linear-gradient(135deg, #059669, #047857)';
      setTimeout(() => {
        document.getElementById('checkinModal').style.display = 'none';
        showToast('Guest successfully checked in!', 'success');
      }, 1000);
    }
    
    function checkOutGuest(name, room) {
      if (confirm('Confirm check-out for ' + name + ' (Room ' + room + ')?')) {
        showToast(name + ' has been checked out from Room ' + room, 'success');
      }
    }
    
    function updateRoomStatus(room) {
      const statuses = ['available', 'occupied', 'cleaning', 'maintenance'];
      const s = statuses[Math.floor(Math.random() * statuses.length)];
      showToast('Room ' + room + ' status updated to: ' + s, 'info');
    }
    
    function assignRequest(btn, id) {
      btn.textContent = '✓ Assigned';
      btn.style.background = 'rgba(16,185,129,0.1)';
      btn.style.color = '#059669';
      btn.style.borderColor = 'rgba(16,185,129,0.2)';
      showToast('Request #' + id + ' assigned successfully', 'success');
    }
    
    function quickCheckin() {
      const name = document.getElementById('walkinName').value;
      const room = document.getElementById('walkinRoom').value;
      if (!name || !room || room === 'Select Room...') {
        showToast('Please enter guest name and select a room', 'error');
        return;
      }
      showToast('Walk-in guest "' + name + '" checked in to Room ' + room + ' successfully!', 'success');
      document.getElementById('walkinName').value = '';
      document.getElementById('walkinRoom').selectedIndex = 0;
    }

    // Load live stats
    axios.get('/api/stats').then(r => {
      const s = r.data.stats;
      console.log('Front desk stats:', s);
    }).catch(e => console.error(e));
  </script>
  `
  
  return c.html(layout('Front Desk Dashboard', content, scripts))
}
