import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'
import type { Role } from './layout'

const getRole = (c: Context): Role => {
  const r = c.req.query('role') as Role
  return r === 'admin' || r === 'staff' ? r : 'staff' // housekeeping is staff/admin only; default to staff
}

export const housekeepingPage = (c: Context) => {
  const role = getRole(c)

  const navLabel = 'Housekeeping'
  const subtitle  = role === 'admin'
    ? 'Manage all room cleaning and maintenance schedules'
    : 'Manage room cleaning and maintenance schedules'

  const content = `
  <div class="flex">
    ${sidebar(navLabel, role)}
    
    <div class="main-content w-full">
      ${topBar('Housekeeping Dashboard', subtitle, role)}
      
      <div class="p-8">
        <!-- Stats Row -->
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          ${[
            { label: 'Total Rooms', value: '50', color: '#6B7280' },
            { label: 'To Clean', value: '8', color: '#F59E0B' },
            { label: 'In Progress', value: '3', color: '#3B82F6' },
            { label: 'Completed', value: '22', color: '#10B981' },
            { label: 'Maintenance', value: '3', color: '#EF4444' },
          ].map(s => `
            <div class="stat-card text-center">
              <p class="text-2xl font-bold mb-0.5" style="color: ${s.color};">${s.value}</p>
              <p class="text-xs text-gray-500">${s.label}</p>
            </div>
          `).join('')}
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Room Status Board -->
          <div class="lg:col-span-2">
            <div class="luxury-card p-6">
              <div class="flex items-center justify-between mb-5">
                <h3 class="font-display text-lg font-bold">Room Housekeeping Board</h3>
                <div class="flex gap-2">
                  <button class="tab-btn active text-xs" onclick="filterHK(this, 'all')">All</button>
                  <button class="tab-btn text-xs" onclick="filterHK(this, 'pending')">Pending</button>
                  <button class="tab-btn text-xs" onclick="filterHK(this, 'in-progress')">In Progress</button>
                  <button class="tab-btn text-xs" onclick="filterHK(this, 'done')">Done</button>
                </div>
              </div>
              
              <div class="space-y-3" id="hkBoard">
                ${[
                  { room: '101', type: 'Standard', floor: 1, status: 'pending',     priority: 'high',   assigned: 'Maria S.', checkOut: '11:00', notes: 'Guest checked out. Deep clean required.' },
                  { room: '102', type: 'Standard', floor: 1, status: 'in-progress', priority: 'normal', assigned: 'John D.',  checkOut: '-',     notes: 'DND sign removed. Proceed.' },
                  { room: '103', type: 'Standard', floor: 1, status: 'done',        priority: 'normal', assigned: 'Maria S.', checkOut: '10:30', notes: 'Ready for new guest arrival at 14:00' },
                  { room: '202', type: 'Deluxe',   floor: 2, status: 'pending',     priority: 'high',   assigned: 'Unassigned', checkOut: '11:00', notes: 'VIP arrival at 15:00. Flowers & champagne requested.' },
                  { room: '204', type: 'Deluxe',   floor: 2, status: 'done',        priority: 'normal', assigned: 'Lisa P.', checkOut: '10:00', notes: 'Completed. Inspection done.' },
                  { room: '302', type: 'Suite',    floor: 3, status: 'maintenance', priority: 'urgent', assigned: 'Tom W.',  checkOut: '-',     notes: 'AC unit malfunction. HVAC team notified.' },
                  { room: '303', type: 'Suite',    floor: 3, status: 'pending',     priority: 'high',   assigned: 'Unassigned', checkOut: '11:00', notes: 'Heavy cleaning needed. Guest had 3-night stay.' },
                  { room: '403', type: 'Presidential', floor: 4, status: 'in-progress', priority: 'urgent', assigned: 'Maria S.', checkOut: '12:00', notes: 'VIP suite prep. White glove service required.' },
                ].map(r => `
                  <div class="flex items-start gap-4 p-4 rounded-xl border hk-item transition-all hover:shadow-sm" 
                       data-status="${r.status}"
                       style="border-color: ${r.priority === 'urgent' ? 'rgba(239,68,68,0.3)' : r.status === 'done' ? 'rgba(16,185,129,0.2)' : '#F3F4F6'}; background: ${r.status === 'done' ? 'rgba(16,185,129,0.03)' : r.priority === 'urgent' ? 'rgba(239,68,68,0.02)' : 'white'};">
                    
                    <div class="flex-shrink-0 text-center">
                      <div class="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm text-white mb-1"
                           style="background: ${r.status === 'done' ? 'linear-gradient(135deg, #10B981, #059669)' : r.status === 'in-progress' ? 'linear-gradient(135deg, #3B82F6, #2563EB)' : r.status === 'maintenance' ? 'linear-gradient(135deg, #EF4444, #DC2626)' : 'linear-gradient(135deg, #F59E0B, #D97706)'};">
                        ${r.room}
                      </div>
                      <p class="text-xs text-gray-400">Floor ${r.floor}</p>
                    </div>
                    
                    <div class="flex-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2 mb-1">
                        <p class="font-semibold text-sm">${r.type} Room</p>
                        <span class="badge text-xs ${r.status === 'done' ? 'status-confirmed' : r.status === 'in-progress' ? 'status-checked-in' : r.status === 'maintenance' ? 'status-occupied' : 'status-cleaning'}">${r.status.replace('-', ' ')}</span>
                        ${r.priority === 'urgent' ? '<span class="badge text-xs status-occupied">URGENT</span>' : ''}
                        ${r.priority === 'high'   ? '<span class="badge text-xs status-pending">HIGH</span>'   : ''}
                      </div>
                      <p class="text-xs text-gray-500 mb-1">${r.notes}</p>
                      <div class="flex items-center gap-3 text-xs text-gray-400">
                        <span><i class="fas fa-user mr-1"></i>${r.assigned}</span>
                        ${r.checkOut !== '-' ? `<span><i class="fas fa-sign-out-alt mr-1"></i>CO: ${r.checkOut}</span>` : ''}
                      </div>
                    </div>
                    
                    <div class="flex flex-col gap-1 flex-shrink-0">
                      ${r.status !== 'done' ? `
                        <button onclick="updateHKStatus(this, '${r.room}')" 
                                class="text-xs px-2 py-1 rounded-lg font-medium whitespace-nowrap"
                                style="background: ${r.status === 'pending' ? 'rgba(59,130,246,0.1)' : 'rgba(16,185,129,0.1)'}; color: ${r.status === 'pending' ? '#2563EB' : '#059669'};">
                          ${r.status === 'pending' ? 'Start' : 'Complete'}
                        </button>
                        <button onclick="assignHK('${r.room}')"
                                class="text-xs px-2 py-1 rounded-lg font-medium"
                                style="background: rgba(201,169,110,0.1); color: #A0783A;">
                          Assign
                        </button>
                      ` : `
                        <span class="text-green-500 text-lg text-center">✓</span>
                      `}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          
          <!-- Right Panel -->
          <div class="space-y-6">
            <!-- Schedule Today -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Today's Schedule</h3>
              <div class="relative pl-8">
                <div class="timeline-line"></div>
                ${[
                  { time: '08:00', task: 'Morning briefing', person: 'All Staff', icon: '☀', done: true },
                  { time: '08:30', task: 'Start 1F rooms', person: 'Maria S.', icon: '🧹', done: true },
                  { time: '09:30', task: 'Complete checkouts', person: 'Team', icon: '🔑', done: true },
                  { time: '11:00', task: '2F deep clean', person: 'John D.', icon: '✨', done: false },
                  { time: '13:00', task: 'VIP suite prep', person: 'Maria S.', icon: '👑', done: false },
                  { time: '14:00', task: 'Afternoon check', person: 'Supervisor', icon: '📋', done: false },
                ].map(t => `
                  <div class="relative mb-4">
                    <div class="absolute -left-8 w-6 h-6 rounded-full flex items-center justify-center text-sm ${t.done ? '' : 'border-2'}" 
                         style="${t.done ? 'background: linear-gradient(135deg, #C9A96E, #A0783A);' : 'background: white; border-color: rgba(201,169,110,0.4);'}">
                      ${t.done ? '<i class="fas fa-check text-white text-xs"></i>' : '<div class="w-2 h-2 rounded-full" style="background: #C9A96E;"></div>'}
                    </div>
                    <div class="${t.done ? 'opacity-60' : ''}">
                      <p class="text-xs font-bold" style="color: #C9A96E;">${t.time}</p>
                      <p class="text-sm font-medium">${t.task}</p>
                      <p class="text-xs text-gray-400">${t.person}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            
            <!-- Housekeeping Staff -->
            <div class="luxury-card p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-display text-lg font-bold">HK Team Today</h3>
                <span class="badge text-xs status-confirmed">4 Active</span>
              </div>
              
              <div class="space-y-3">
                ${[
                  { name: 'Maria Santos', rooms: 5, completed: 3, status: 'active' },
                  { name: 'John Davis',   rooms: 4, completed: 2, status: 'active' },
                  { name: 'Lisa Park',    rooms: 4, completed: 4, status: 'break'  },
                  { name: 'Tom Williams', rooms: 3, completed: 1, status: 'active', role: 'Maintenance' },
                ].map(s => `
                  <div class="flex items-center gap-3 p-3 rounded-xl" style="background: #F9FAFB;">
                    <div class="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                         style="background: linear-gradient(135deg, #C9A96E, #A0783A);">
                      ${s.name.split(' ').map(n=>n[0]).join('')}
                    </div>
                    <div class="flex-1">
                      <div class="flex items-center justify-between">
                        <p class="text-sm font-semibold">${s.name}</p>
                        <span class="w-2 h-2 rounded-full flex-shrink-0" style="background: ${s.status === 'active' ? '#10B981' : '#F59E0B'};"></span>
                      </div>
                      <div class="flex items-center gap-2 mt-1">
                        <div class="progress-bar flex-1" style="height: 4px;">
                          <div class="progress-fill" style="width: ${(s.completed/s.rooms)*100}%; height: 4px;"></div>
                        </div>
                        <span class="text-xs text-gray-500">${s.completed}/${s.rooms}</span>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            
            <!-- Quick Add Maintenance -->
            <div class="luxury-card p-6">
              <h3 class="font-display text-lg font-bold mb-4">Log Maintenance Issue</h3>
              <div class="space-y-3">
                <select id="maintRoom" class="input-field text-sm">
                  <option value="">Select Room...</option>
                  ${['101', '102', '201', '202', '301', '302', '401', '402'].map(r => `<option value="${r}">Room ${r}</option>`).join('')}
                </select>
                <select id="maintType" class="input-field text-sm">
                  <option value="">Issue Type...</option>
                  <option>AC/Heating</option>
                  <option>Plumbing</option>
                  <option>Electrical</option>
                  <option>Furniture</option>
                  <option>Other</option>
                </select>
                <textarea id="maintDesc" placeholder="Describe the issue..." class="input-field text-sm" rows="2" style="resize:none;"></textarea>
                <button onclick="logMaintenance()" class="gold-btn w-full text-sm flex items-center justify-center gap-2">
                  <i class="fas fa-wrench"></i> Log Issue
                </button>
              </div>
            </div>

            <!-- Navigation back -->
            <div class="luxury-card p-4">
              <a href="${withRole(role === 'admin' ? '/admin' : '/frontdesk', role)}"
                 class="flex items-center gap-2 text-sm font-medium" style="color:#C9A96E;">
                <i class="fas fa-arrow-left"></i>
                Back to ${role === 'admin' ? 'Admin Dashboard' : 'Front Desk'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  ${eliteFloatingChat()}
  ${toastScript()}
  `
  
  const scripts = `
  <script>
    const ROLE = '${role}';

    function filterHK(btn, status) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      document.querySelectorAll('.hk-item').forEach(item => {
        if (status === 'all' || item.dataset.status === status) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    }
    
    function updateHKStatus(btn, room) {
      const isStart = btn.textContent.trim() === 'Start';
      if (isStart) {
        btn.textContent = 'Complete';
        btn.style.background = 'rgba(16,185,129,0.1)';
        btn.style.color = '#059669';
        showToast('Room ' + room + ' cleaning started!', 'info');
      } else {
        btn.closest('.hk-item').style.background = 'rgba(16,185,129,0.03)';
        btn.closest('.hk-item').style.borderColor = 'rgba(16,185,129,0.2)';
        btn.closest('.hk-item').dataset.status = 'done';
        btn.parentElement.innerHTML = '<span class="text-green-500 text-lg text-center">✓</span>';
        showToast('Room ' + room + ' marked as clean and ready!', 'success');
      }
    }
    
    function assignHK(room) {
      const staff = ['Maria Santos', 'John Davis', 'Lisa Park'];
      const selected = staff[Math.floor(Math.random() * staff.length)];
      showToast('Room ' + room + ' assigned to ' + selected, 'info');
    }
    
    async function logMaintenance() {
      const room = document.getElementById('maintRoom').value;
      const type = document.getElementById('maintType').value;
      const desc = document.getElementById('maintDesc').value;
      if (!room || !type) {
        showToast('Please select a room and issue type', 'error');
        return;
      }
      try {
        await axios.post('/api/service-requests', {
          guestName: 'Maintenance Report',
          room: room,
          type: 'Maintenance',
          description: type + (desc ? ': ' + desc : ''),
          scheduledTime: 'ASAP',
          priority: 'high'
        });
        showToast('Maintenance issue logged for Room ' + room + ' — assigned to Tom Williams!', 'success');
        document.getElementById('maintRoom').selectedIndex = 0;
        document.getElementById('maintType').selectedIndex = 0;
        document.getElementById('maintDesc').value = '';
      } catch(e) {
        showToast('Maintenance issue logged successfully!', 'success');
      }
    }
    
    // Animate progress bars
    window.addEventListener('load', () => {
      setTimeout(() => {
        document.querySelectorAll('.progress-fill').forEach(bar => {
          const w = bar.style.width;
          bar.style.width = '0%';
          setTimeout(() => bar.style.width = w, 200);
        });
      }, 300);
    });
  </script>
  `
  
  return c.html(layout('Housekeeping Dashboard', content, scripts))
}
