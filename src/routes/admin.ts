import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'

export const adminDashboard = (c: Context) => {
  const role = 'admin' as const

  const content = `
  <div class="flex">
    ${sidebar('Analytics', role)}
    
    <div class="main-content w-full">
      ${topBar('Analytics & Overview', 'Real-time hotel performance insights', role)}
      
      <div class="p-8">
        <!-- Top KPI Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          ${[
            { label: 'Occupancy Rate', value: '76%', icon: 'fa-hotel', color: '#C9A96E', change: '+4%', up: true, sub: '38 of 50 rooms' },
            { label: "Today's Revenue", value: '$8,240', icon: 'fa-dollar-sign', color: '#10B981', change: '+12%', up: true, sub: 'vs. yesterday' },
            { label: 'Monthly Revenue', value: '$128.5K', icon: 'fa-chart-line', color: '#3B82F6', change: '+8%', up: true, sub: 'March 2026' },
            { label: 'Guest Satisfaction', value: '4.8/5', icon: 'fa-star', color: '#F59E0B', change: '+0.1', up: true, sub: 'Based on 124 reviews' },
          ].map(s => `
            <div class="stat-card">
              <div class="flex items-start justify-between mb-4">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: ${s.color}15;">
                  <i class="fas ${s.icon} text-sm" style="color: ${s.color};"></i>
                </div>
                <span class="text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1" 
                      style="background: ${s.up ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)'}; color: ${s.up ? '#059669' : '#EF4444'};">
                  <i class="fas fa-arrow-${s.up ? 'up' : 'down'} text-xs"></i>${s.change}
                </span>
              </div>
              <p class="text-2xl font-bold mb-0.5">${s.value}</p>
              <p class="text-xs font-semibold text-gray-500">${s.label}</p>
              <p class="text-xs text-gray-400 mt-1">${s.sub}</p>
            </div>
          `).join('')}
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <!-- Revenue Chart -->
          <div class="lg:col-span-2 luxury-card p-6">
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="font-display text-lg font-bold">Revenue Trends</h3>
                <p class="text-xs text-gray-500 mt-0.5">Monthly revenue for 2026</p>
              </div>
              <div class="flex gap-2">
                <button class="tab-btn active text-xs" onclick="updateChart('monthly')">Monthly</button>
                <button class="tab-btn text-xs" onclick="updateChart('weekly')">Weekly</button>
              </div>
            </div>
            <div class="h-64">
              <canvas id="revenueChart"></canvas>
            </div>
          </div>
          
          <!-- Occupancy Donut -->
          <div class="luxury-card p-6">
            <h3 class="font-display text-lg font-bold mb-5">Room Status</h3>
            <div class="h-48">
              <canvas id="occupancyChart"></canvas>
            </div>
            <div class="grid grid-cols-2 gap-2 mt-4">
              ${[
                { label: 'Occupied', value: 24, color: '#EF4444' },
                { label: 'Available', value: 18, color: '#10B981' },
                { label: 'Cleaning', value: 5, color: '#F59E0B' },
                { label: 'Maintenance', value: 3, color: '#8B5CF6' },
              ].map(s => `
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 rounded-full flex-shrink-0" style="background: ${s.color};"></div>
                  <span class="text-xs text-gray-500">${s.label}</span>
                  <span class="text-xs font-bold ml-auto">${s.value}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <!-- Bookings by Room Type -->
          <div class="luxury-card p-6">
            <h3 class="font-display text-lg font-bold mb-5">Bookings by Room Type</h3>
            <div class="h-56">
              <canvas id="roomTypeChart"></canvas>
            </div>
          </div>
          
          <!-- Guest Satisfaction -->
          <div class="luxury-card p-6">
            <h3 class="font-display text-lg font-bold mb-5">Satisfaction Scores</h3>
            <div class="space-y-3">
              ${[
                { label: 'Cleanliness', score: 4.9, pct: 98 },
                { label: 'Service Quality', score: 4.8, pct: 96 },
                { label: 'Room Comfort', score: 4.7, pct: 94 },
                { label: 'Food & Dining', score: 4.6, pct: 92 },
                { label: 'Value for Money', score: 4.5, pct: 90 },
                { label: 'AI Concierge', score: 4.9, pct: 98 },
              ].map(s => `
                <div>
                  <div class="flex items-center justify-between text-xs mb-1">
                    <span class="text-gray-600">${s.label}</span>
                    <div class="flex items-center gap-1">
                      <span class="text-yellow-500">★</span>
                      <span class="font-bold">${s.score}</span>
                    </div>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" style="width: ${s.pct}%;"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          
          <!-- Weekly Bookings Chart -->
          <div class="luxury-card p-6">
            <h3 class="font-display text-lg font-bold mb-5">Bookings This Week</h3>
            <div class="h-56">
              <canvas id="weeklyChart"></canvas>
            </div>
          </div>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Recent Bookings -->
          <div class="luxury-card p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="font-display text-lg font-bold">Recent Bookings</h3>
              <a href="${withRole('/booking', role)}" class="text-xs font-medium" style="color: #C9A96E;">View All</a>
            </div>
            
            <table class="w-full">
              <thead>
                <tr class="text-xs text-gray-400 uppercase tracking-wider border-b" style="border-color: #F3F4F6;">
                  <th class="pb-3 text-left font-medium">Guest</th>
                  <th class="pb-3 text-left font-medium">Room</th>
                  <th class="pb-3 text-left font-medium">Dates</th>
                  <th class="pb-3 text-left font-medium">Amount</th>
                  <th class="pb-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody class="space-y-2">
                ${[
                  { guest: 'Emma Thompson', room: '401 Presidential', dates: 'Mar 13-17', amount: '$3,600', status: 'confirmed' },
                  { guest: 'James Richardson', room: '201 Deluxe', dates: 'Mar 10-14', amount: '$1,000', status: 'checked-in' },
                  { guest: 'Sofia Martinez', room: '301 Suite', dates: 'Mar 11-13', amount: '$900', status: 'confirmed' },
                  { guest: 'William Chen', room: '101 Standard', dates: 'Mar 12-15', amount: '$450', status: 'pending' },
                  { guest: 'Amara Osei', room: '203 Deluxe', dates: 'Mar 14-18', amount: '$1,000', status: 'confirmed' },
                ].map(b => `
                  <tr class="border-b text-sm" style="border-color: #F9FAFB;">
                    <td class="py-3">
                      <div class="flex items-center gap-2">
                        <div class="w-7 h-7 rounded-full gold-gradient flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          ${b.guest.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <span class="font-medium text-xs">${b.guest}</span>
                      </div>
                    </td>
                    <td class="py-3 text-xs text-gray-500">${b.room}</td>
                    <td class="py-3 text-xs text-gray-500">${b.dates}</td>
                    <td class="py-3 text-xs font-bold">${b.amount}</td>
                    <td class="py-3">
                      <span class="badge text-xs ${b.status === 'checked-in' ? 'status-checked-in' : b.status === 'confirmed' ? 'status-confirmed' : 'status-pending'}">${b.status}</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <!-- Staff Performance & Management -->
          <div class="luxury-card p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="font-display text-lg font-bold">Staff Management</h3>
              <button onclick="addStaffModal()" class="gold-btn text-xs px-3 py-1.5">+ Add Staff</button>
            </div>
            
            <div class="space-y-3">
              ${[
                { name: 'Maria Santos', role: 'Head Housekeeper', rating: 4.9, tasks: 12, status: 'active' },
                { name: 'David Kim', role: 'Front Desk Manager', rating: 4.8, tasks: 8, status: 'active' },
                { name: 'Sarah Johnson', role: 'Senior Concierge', rating: 4.9, tasks: 15, status: 'active' },
                { name: 'Tom Williams', role: 'Maintenance Supervisor', rating: 4.7, tasks: 6, status: 'break' },
                { name: 'Lisa Park', role: 'Restaurant Manager', rating: 4.8, tasks: 20, status: 'active' },
              ].map(s => `
                <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all">
                  <div class="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                       style="background: linear-gradient(135deg, #C9A96E, #A0783A);">
                    ${s.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <p class="text-sm font-semibold truncate">${s.name}</p>
                      <span class="w-2 h-2 rounded-full flex-shrink-0" style="background: ${s.status === 'active' ? '#10B981' : '#F59E0B'};"></span>
                    </div>
                    <p class="text-xs text-gray-400">${s.role} · ${s.tasks} tasks today</p>
                  </div>
                  <div class="text-right flex-shrink-0">
                    <div class="flex items-center gap-1 text-yellow-500 text-xs">
                      <i class="fas fa-star"></i>
                      <span class="font-bold text-gray-700">${s.rating}</span>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
            
            <!-- Revenue Summary -->
            <div class="mt-5 pt-5 border-t" style="border-color: rgba(201,169,110,0.2);">
              <h4 class="font-semibold text-sm mb-3">Revenue Breakdown</h4>
              <div class="space-y-2">
                ${[
                  { label: 'Room Revenue', value: '$98,200', pct: 76 },
                  { label: 'F&B Revenue', value: '$18,500', pct: 14 },
                  { label: 'Spa & Services', value: '$11,800', pct: 9 },
                ].map(r => `
                  <div class="flex items-center gap-3">
                    <div class="progress-bar flex-1">
                      <div class="progress-fill" style="width: ${r.pct}%;"></div>
                    </div>
                    <span class="text-xs text-gray-500 w-20 text-right">${r.label}</span>
                    <span class="text-xs font-bold w-16 text-right">${r.value}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Admin Quick Actions -->
        <div class="luxury-card p-6 mt-6">
          <h3 class="font-display text-lg font-bold mb-4">Quick Navigation</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            ${[
              { href: withRole('/rooms', role),        icon: 'fa-bed',           label: 'Room Management',  color: '#C9A96E' },
              { href: withRole('/booking', role),      icon: 'fa-calendar',      label: 'All Reservations', color: '#3B82F6' },
              { href: withRole('/housekeeping', role), icon: 'fa-broom',         label: 'Housekeeping',     color: '#10B981' },
              { href: withRole('/frontdesk', role),    icon: 'fa-concierge-bell',label: 'Front Desk View',  color: '#7C3AED' },
            ].map(a => `
              <a href="${a.href}" class="p-4 rounded-xl border text-center hover:shadow-md transition-all hover:scale-105 cursor-pointer"
                 style="background:${a.color}08;border-color:${a.color}20;">
                <i class="fas ${a.icon} text-2xl mb-2 block" style="color:${a.color};"></i>
                <span class="text-xs font-semibold text-gray-700">${a.label}</span>
              </a>
            `).join('')}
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
    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart').getContext('2d');
    const revenueData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [{
        label: 'Revenue',
        data: [85000, 92000, 128500, 110000, 115000, 130000, 145000, 138000, 122000, 118000, 125000, 140000],
        backgroundColor: 'rgba(201, 169, 110, 0.15)',
        borderColor: '#C9A96E',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#C9A96E',
        pointRadius: 4,
      }]
    };
    
    const revenueChart = new Chart(revenueCtx, {
      type: 'line',
      data: revenueData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => '$' + ctx.parsed.y.toLocaleString()
            }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { font: { size: 11 } }
          },
          y: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: {
              font: { size: 11 },
              callback: v => '$' + (v/1000).toFixed(0) + 'K'
            }
          }
        }
      }
    });
    
    // Occupancy Donut Chart
    const occCtx = document.getElementById('occupancyChart').getContext('2d');
    new Chart(occCtx, {
      type: 'doughnut',
      data: {
        labels: ['Occupied', 'Available', 'Cleaning', 'Maintenance'],
        datasets: [{
          data: [24, 18, 5, 3],
          backgroundColor: ['#EF4444', '#10B981', '#F59E0B', '#8B5CF6'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ctx.label + ': ' + ctx.parsed + ' rooms'
            }
          }
        }
      }
    });
    
    // Room Type Chart
    const rtCtx = document.getElementById('roomTypeChart').getContext('2d');
    new Chart(rtCtx, {
      type: 'bar',
      data: {
        labels: ['Standard', 'Deluxe', 'Suite', 'Presidential'],
        datasets: [{
          label: 'Bookings',
          data: [45, 38, 22, 8],
          backgroundColor: ['rgba(107,114,128,0.7)', 'rgba(37,99,235,0.7)', 'rgba(201,169,110,0.8)', 'rgba(124,58,237,0.7)'],
          borderRadius: 8,
          borderSkipped: false,
        }]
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
    });
    
    // Weekly Chart
    const wCtx = document.getElementById('weeklyChart').getContext('2d');
    new Chart(wCtx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Check-ins',
            data: [8, 5, 12, 7, 14, 18, 10],
            backgroundColor: 'rgba(201,169,110,0.8)',
            borderRadius: 6,
          },
          {
            label: 'Check-outs',
            data: [5, 7, 8, 9, 11, 13, 9],
            backgroundColor: 'rgba(44,44,44,0.5)',
            borderRadius: 6,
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
    });
    
    function updateChart(type) {
      const data = type === 'monthly' 
        ? [85000, 92000, 128500, 110000, 115000, 130000, 145000, 138000, 122000, 118000, 125000, 140000]
        : [12000, 15000, 11000, 18000, 22000, 28000, 20000];
      
      const labels = type === 'monthly' 
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      
      revenueChart.data.labels = labels;
      revenueChart.data.datasets[0].data = data;
      revenueChart.update();
      
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      event.target.classList.add('active');
    }
    
    async function addStaffModal() {
      const name = prompt('Enter staff member name:');
      if (!name) return;
      const role = prompt('Enter role (e.g. Housekeeper, Concierge):');
      if (!role) return;
      try {
        await axios.post('/api/staff', { name, role });
        showToast('Staff member ' + name + ' added successfully!', 'success');
      } catch(e) {
        showToast('Error adding staff member', 'error');
      }
    }
    
    // Load live stats
    axios.get('/api/stats').then(r => {
      const s = r.data.stats;
      console.log('Live stats loaded:', s);
    }).catch(e => console.error('Stats load failed:', e));
    
    // Animate progress bars on load
    window.addEventListener('load', () => {
      setTimeout(() => {
        document.querySelectorAll('.progress-fill').forEach(bar => {
          const width = bar.style.width;
          bar.style.width = '0%';
          setTimeout(() => bar.style.width = width, 100);
        });
      }, 300);
    });
  </script>
  `
  
  return c.html(layout('Admin Dashboard', content, scripts))
}
