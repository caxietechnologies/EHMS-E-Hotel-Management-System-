import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'
import type { Role } from './layout'

// ── helper – read role from query (default: guest) ────────────────────────────
const getRole = (c: Context): Role => {
  const r = c.req.query('role') as Role
  return r === 'admin' || r === 'staff' ? r : 'guest'
}

export const roomsPage = (c: Context) => {
  const role = getRole(c)

  // Label for each view
  const viewTitle: Record<Role,string> = {
    guest: 'Browse & Book Rooms',
    staff: 'Room Management',
    admin: 'Room Inventory & Management',
  }
  const viewSub: Record<Role,string> = {
    guest: 'Find your perfect accommodation',
    staff: 'View and update room status',
    admin: 'Manage rooms, pricing and availability',
  }

  const roomData = [
    { id:1,  number:'101', type:'Standard',     status:'available',   price:150,  floor:1, icon:'🛏',  color:'#6B7280', beds:'1 Queen', size:'30 m²',  amenities:['WiFi','TV','AC','Mini Bar','Safe'],            desc:'Cozy and well-appointed room for a pleasant stay.' },
    { id:2,  number:'102', type:'Standard',     status:'occupied',    price:150,  floor:1, icon:'🛏',  color:'#6B7280', beds:'2 Twins', size:'30 m²',  amenities:['WiFi','TV','AC','Safe'],                       desc:'Comfortable twin room ideal for colleagues.' },
    { id:3,  number:'103', type:'Standard',     status:'available',   price:150,  floor:1, icon:'🛏',  color:'#6B7280', beds:'1 King',  size:'32 m²',  amenities:['WiFi','TV','AC','Mini Bar'],                    desc:'Spacious standard room with king bed.' },
    { id:4,  number:'104', type:'Standard',     status:'cleaning',    price:150,  floor:1, icon:'🛏',  color:'#6B7280', beds:'1 Queen', size:'30 m²',  amenities:['WiFi','TV','AC'],                               desc:'Standard room currently being prepared.' },
    { id:5,  number:'201', type:'Deluxe',       status:'occupied',    price:250,  floor:2, icon:'🌊', color:'#2563EB', beds:'1 King',  size:'45 m²',  amenities:['WiFi','TV','AC','Mini Bar','Balcony','Sea View'],'desc':'Spacious deluxe room with sea-view balcony.' },
    { id:6,  number:'202', type:'Deluxe',       status:'cleaning',    price:250,  floor:2, icon:'🌴', color:'#059669', beds:'1 King',  size:'42 m²',  amenities:['WiFi','TV','AC','Mini Bar','Balcony'],           desc:'Beautiful garden-view room.' },
    { id:7,  number:'203', type:'Deluxe',       status:'available',   price:250,  floor:2, icon:'🌊', color:'#2563EB', beds:'1 King',  size:'45 m²',  amenities:['WiFi','TV','AC','Mini Bar','Balcony','Sea View'],'desc':'Deluxe sea view room with modern décor.' },
    { id:8,  number:'204', type:'Deluxe',       status:'available',   price:260,  floor:2, icon:'💎', color:'#0891B2', beds:'1 King',  size:'48 m²',  amenities:['WiFi','TV','Balcony','Sea View','Rainfall Shower'],'desc':'Newly renovated deluxe room.' },
    { id:9,  number:'301', type:'Suite',        status:'available',   price:450,  floor:3, icon:'⭐', color:'#C9A96E', beds:'1 King + Sofa', size:'75 m²', amenities:['WiFi','TV','Jacuzzi','Living Room','Sea View','Butler'],'desc':'Luxurious suite with Jacuzzi and sea views.' },
    { id:10, number:'302', type:'Suite',        status:'maintenance', price:450,  floor:3, icon:'⭐', color:'#C9A96E', beds:'1 King + Sofa', size:'75 m²', amenities:['WiFi','TV','AC','Jacuzzi','Living Room'],    desc:'Suite undergoing maintenance.' },
    { id:11, number:'303', type:'Suite',        status:'available',   price:480,  floor:3, icon:'🌅', color:'#DC2626', beds:'1 King + Sofa', size:'80 m²', amenities:['WiFi','TV','Jacuzzi','Corner View','Kitchen'], 'desc':'Corner suite with 180° panoramic views.' },
    { id:12, number:'401', type:'Presidential', status:'available',   price:900,  floor:4, icon:'👑', color:'#7C3AED', beds:'2 Kings', size:'150 m²', amenities:['WiFi','Private Pool','Butler 24/7','Jacuzzi','Sea View'],'desc':'Ultimate luxury with private pool & butler.' },
    { id:13, number:'402', type:'Presidential', status:'available',   price:950,  floor:4, icon:'✨', color:'#7C3AED', beds:'2 Kings', size:'200 m²', amenities:['WiFi','Home Theater','Private Pool','Butler 24/7','Wine Cellar'],'desc':'Penthouse-level suite with private elevator.' },
  ]

  // Admin/staff get extra controls
  const adminControls = (r: typeof roomData[0]) =>
    role !== 'guest' ? `
    <div class="border-t pt-3 mt-3" style="border-color:rgba(201,169,110,.15);">
      <label class="text-xs text-gray-400 block mb-1">Update Status</label>
      <select onchange="updateStatus(${r.id}, this.value, '${r.number}')"
              class="input-field text-xs py-1.5 pr-8"
              style="border-color:rgba(201,169,110,.3);">
        ${['available','occupied','cleaning','maintenance'].map(s=>
          `<option value="${s}" ${r.status===s?'selected':''}>${s.charAt(0).toUpperCase()+s.slice(1)}</option>`
        ).join('')}
      </select>
    </div>` : ''

  const content = `
  <div class="flex">
    ${sidebar(role === 'guest' ? 'Browse Rooms' : 'Room Management', role)}
    <div class="main-content w-full">
      ${topBar(viewTitle[role], viewSub[role], role)}

      <div class="p-8">
        <!-- Stats row for staff/admin -->
        ${role !== 'guest' ? `
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8" id="roomStatsRow">
          ${[
            { label:'Total Rooms',  id:'stat-total', color:'#6B7280' },
            { label:'Available',    id:'stat-avail', color:'#10B981' },
            { label:'Occupied',     id:'stat-occ',   color:'#EF4444' },
            { label:'Needs Attention',id:'stat-attn',color:'#F59E0B' },
          ].map(s=>`
          <div class="stat-card text-center">
            <p class="text-2xl font-bold" id="${s.id}" style="color:${s.color};">—</p>
            <p class="text-xs text-gray-500 mt-1">${s.label}</p>
          </div>`).join('')}
        </div>` : ''}

        <!-- Search & Filter Bar -->
        <div class="luxury-card p-5 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div class="md:col-span-1">
              <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Check In</label>
              <input type="date" id="filterCheckIn" class="input-field text-sm" value="2026-03-12">
            </div>
            <div class="md:col-span-1">
              <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Check Out</label>
              <input type="date" id="filterCheckOut" class="input-field text-sm" value="2026-03-16">
            </div>
            <div>
              <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Room Type</label>
              <select id="filterType" class="input-field text-sm" onchange="filterRooms()">
                <option value="">All Types</option>
                <option>Standard</option><option>Deluxe</option>
                <option>Suite</option><option>Presidential</option>
              </select>
            </div>
            <div>
              <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                ${role === 'guest' ? 'Max Price/Night' : 'Status Filter'}
              </label>
              ${role === 'guest' ? `
              <select id="filterPrice" class="input-field text-sm" onchange="filterRooms()">
                <option value="9999">Any Price</option>
                <option value="200">Under $200</option>
                <option value="300">Under $300</option>
                <option value="500">Under $500</option>
                <option value="1000">Under $1,000</option>
              </select>` : `
              <select id="filterStatus" class="input-field text-sm" onchange="filterRooms()">
                <option value="">All Status</option>
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="cleaning">Cleaning</option>
                <option value="maintenance">Maintenance</option>
              </select>`}
            </div>
            <button onclick="filterRooms()" class="gold-btn w-full flex items-center justify-center gap-2 text-sm">
              <i class="fas fa-search"></i> Search
            </button>
          </div>
        </div>

        <!-- Filter chips -->
        <div class="flex gap-2 flex-wrap mb-6">
          <span class="text-sm text-gray-400 mt-1">Quick filter:</span>
          ${['All','Available','Sea View','Jacuzzi','Balcony','Butler'].map((f,i)=>`
          <button onclick="setChip(this,'${f}')"
                  class="filter-chip px-4 py-1.5 rounded-full text-sm font-medium transition-all border"
                  style="background:${i===0?'linear-gradient(135deg,#C9A96E,#A0783A)':'white'};
                         color:${i===0?'white':'#6B7280'};
                         border-color:${i===0?'transparent':'#E5E7EB'};">
            ${f}
          </button>`).join('')}
        </div>

        <!-- Room grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="roomGrid">
          ${roomData.map(r => `
          <div class="room-card room-item"
               data-type="${r.type}" data-price="${r.price}"
               data-status="${r.status}" data-amenities="${r.amenities.join(',').toLowerCase()}">

            <div class="relative h-48 flex items-center justify-center text-6xl overflow-hidden"
                 style="background:linear-gradient(135deg,${r.color}12,${r.color}28);">
              <span>${r.icon}</span>
              <div class="absolute inset-0 flex flex-col justify-between p-3">
                <div class="flex justify-between items-start">
                  <span class="badge text-xs status-${r.status}">${r.status==='available'?'✓ Available':r.status.charAt(0).toUpperCase()+r.status.slice(1)}</span>
                  <span class="text-xs font-bold text-white px-2 py-1 rounded-lg" style="background:rgba(0,0,0,.55);">Room ${r.number}</span>
                </div>
                <div class="flex justify-between items-end">
                  <span class="text-xs text-white/80 bg-black/40 px-2 py-1 rounded-lg">F${r.floor} · ${r.size}</span>
                  <span class="text-white font-bold text-base bg-black/40 px-2 py-1 rounded-lg">$${r.price}<span class="text-xs font-normal">/night</span></span>
                </div>
              </div>
            </div>

            <div class="p-5">
              <div class="flex items-start justify-between mb-1.5">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider" style="color:${r.color};">${r.type}</span>
                  <h3 class="font-display text-base font-bold mt-0.5">${r.type} ${r.number}</h3>
                </div>
                <div class="flex items-center gap-1 text-yellow-500 text-xs">
                  <i class="fas fa-star"></i><span class="text-gray-700 font-semibold">4.8</span>
                </div>
              </div>
              <p class="text-xs text-gray-500 mb-2 leading-relaxed">${r.desc}</p>
              <p class="text-xs text-gray-400 mb-2"><i class="fas fa-bed mr-1"></i>${r.beds}</p>
              <div class="flex flex-wrap gap-1 mb-3">
                ${r.amenities.slice(0,4).map(a=>`<span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">${a}</span>`).join('')}
                ${r.amenities.length>4?`<span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">+${r.amenities.length-4} more</span>`:''}
              </div>

              ${adminControls(r)}

              <div class="flex gap-2 ${role !== 'guest' ? 'mt-3' : ''}">
                <button onclick="showDetails(${JSON.stringify(r).replace(/'/g,'&apos;')})"
                        class="flex-1 py-2 rounded-xl border text-xs font-semibold transition-all hover:bg-gray-50"
                        style="border-color:rgba(201,169,110,.3);color:#A0783A;">
                  Details
                </button>
                ${role === 'guest' ? `
                <button onclick="bookRoom(${JSON.stringify(r).replace(/'/g,'&apos;')})"
                        class="flex-1 gold-btn text-xs py-2 justify-center ${r.status!=='available'?'opacity-50 cursor-not-allowed':''}"
                        ${r.status!=='available'?'disabled':''}>
                  ${r.status==='available'?'Book Now':'Unavailable'}
                </button>` : `
                <button onclick="assignRoom('${r.number}')"
                        class="flex-1 text-xs py-2 rounded-xl font-semibold transition-all"
                        style="background:rgba(59,130,246,.1);color:#2563EB;border:1px solid rgba(59,130,246,.2);">
                  Assign Guest
                </button>`}
              </div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </div>

  <!-- Room Details Modal -->
  <div id="roomModal" class="modal-overlay" style="display:none;">
    <div class="modal-content" style="max-width:540px;">
      <div class="flex items-center justify-between mb-5">
        <h3 class="font-display text-xl font-bold" id="modalTitle">Room Details</h3>
        <button onclick="closeModal('roomModal')" class="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
      </div>
      <div id="modalBody"></div>
    </div>
  </div>

  <!-- Booking Modal (guest only) -->
  <div id="bookingModal" class="modal-overlay" style="display:none;">
    <div class="modal-content">
      <div class="flex items-center justify-between mb-5">
        <h3 class="font-display text-xl font-bold">Confirm Reservation</h3>
        <button onclick="closeModal('bookingModal')" class="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
      </div>
      <div id="bookSummary" class="p-4 rounded-xl mb-4" style="background:var(--cream);border:1px solid rgba(201,169,110,.2);"></div>
      <div class="space-y-3 mb-4">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs text-gray-500 font-semibold block mb-1">Check-in</label>
            <input type="date" id="bkCheckIn" class="input-field text-sm" value="2026-03-12">
          </div>
          <div>
            <label class="text-xs text-gray-500 font-semibold block mb-1">Check-out</label>
            <input type="date" id="bkCheckOut" class="input-field text-sm" value="2026-03-16">
          </div>
        </div>
        <select class="input-field text-sm">
          <option>2 Guests</option><option>1 Guest</option>
          <option>3 Guests</option><option>4 Guests</option>
        </select>
        <textarea placeholder="Special requests (optional)…" class="input-field text-sm" rows="2" style="resize:none;"></textarea>
        <select class="input-field text-sm">
          <option>💳 Credit Card on file</option>
          <option>💰 Pay at Hotel</option>
        </select>
      </div>
      <div id="bkTotal" class="p-3 rounded-xl mb-4 text-sm font-bold text-center"
           style="background:rgba(201,169,110,.1);color:#A0783A;"></div>
      <button onclick="confirmBooking()" class="gold-btn w-full justify-center gap-2">
        <i class="fas fa-check-circle"></i> Confirm Reservation
      </button>
    </div>
  </div>

  ${eliteFloatingChat()}
  ${toastScript()}
  `

  const scripts = `
  <script>
    const ROLE = '${role}';
    let selectedRoom = null;

    // Load stats for staff/admin
    if(ROLE !== 'guest'){
      axios.get('/api/stats').then(r=>{
        const s = r.data.stats;
        document.getElementById('stat-total').textContent = s.totalRooms;
        document.getElementById('stat-avail').textContent = s.available;
        document.getElementById('stat-occ').textContent   = s.occupied;
        document.getElementById('stat-attn').textContent  = s.cleaning + s.maintenance;
      });
    }

    function filterRooms(){
      const type   = document.getElementById('filterType')?.value || '';
      const price  = parseInt(document.getElementById('filterPrice')?.value || '9999');
      const status = document.getElementById('filterStatus')?.value || '';

      document.querySelectorAll('.room-item').forEach(card=>{
        const t  = card.dataset.type;
        const p  = parseInt(card.dataset.price);
        const st = card.dataset.status;
        const show =
          (!type   || t  === type)   &&
          (!status || st === status) &&
          (ROLE !== 'guest' || p <= price);
        card.style.display = show ? 'block' : 'none';
      });
    }

    function setChip(btn, filter){
      document.querySelectorAll('.filter-chip').forEach(b=>{
        b.style.background='white'; b.style.color='#6B7280'; b.style.borderColor='#E5E7EB';
      });
      btn.style.background='linear-gradient(135deg,#C9A96E,#A0783A)';
      btn.style.color='white'; btn.style.borderColor='transparent';

      document.querySelectorAll('.room-item').forEach(card=>{
        if(filter==='All'){ card.style.display='block'; return; }
        if(filter==='Available'){ card.style.display = card.dataset.status==='available'?'block':'none'; return; }
        const amen = card.dataset.amenities || '';
        card.style.display = amen.toLowerCase().includes(filter.toLowerCase()) ? 'block' : 'none';
      });
    }

    function showDetails(r){
      document.getElementById('modalTitle').textContent = r.type+' Room '+r.number;
      document.getElementById('modalBody').innerHTML = \`
        <div class="h-36 rounded-xl flex items-center justify-center text-5xl mb-4"
             style="background:linear-gradient(135deg,rgba(201,169,110,.1),rgba(201,169,110,.2));">\${r.icon}</div>
        <p class="text-gray-600 text-sm mb-4">\${r.desc}</p>
        <div class="flex items-center justify-between p-3 rounded-xl mb-4" style="background:var(--cream);">
          <span class="font-display text-2xl font-bold">$\${r.price}</span>
          <span class="text-gray-400 text-sm">per night</span>
        </div>
        <div class="grid grid-cols-2 text-xs gap-2 mb-4">
          <div class="p-2 rounded-lg bg-gray-50"><span class="text-gray-400">Floor</span><br><b>Floor \${r.floor}</b></div>
          <div class="p-2 rounded-lg bg-gray-50"><span class="text-gray-400">Size</span><br><b>\${r.size}</b></div>
          <div class="p-2 rounded-lg bg-gray-50"><span class="text-gray-400">Beds</span><br><b>\${r.beds}</b></div>
          <div class="p-2 rounded-lg bg-gray-50"><span class="text-gray-400">Rating</span><br><b class="text-yellow-500">★ 4.8</b></div>
        </div>
        <div class="flex flex-wrap gap-1.5 mb-4">
          \${r.amenities.map(a=>'<span class="badge text-xs" style="background:rgba(201,169,110,.1);color:#A0783A;">'+a+'</span>').join('')}
        </div>
        \${ROLE==='guest' && r.status==='available' ? '<button onclick="bookRoom('+JSON.stringify(r).replace(/"/g,\\'&quot;\\')+'); closeModal(\\'roomModal\\')" class="gold-btn w-full justify-center gap-2 text-sm"><i class=\\"fas fa-calendar-check\\"></i> Book This Room</button>' : ''}
      \`;
      document.getElementById('roomModal').style.display='flex';
    }

    function bookRoom(r){
      selectedRoom = r;
      document.getElementById('bookSummary').innerHTML =
        '<div class="flex items-center gap-3"><span class="text-3xl">'+r.icon+'</span>'+
        '<div><p class="font-display font-bold">'+r.type+' Room '+r.number+'</p>'+
        '<p class="text-sm text-gray-500">$'+r.price+'/night</p></div></div>';
      updateBkTotal();
      document.getElementById('bookingModal').style.display='flex';
    }

    function updateBkTotal(){
      if(!selectedRoom) return;
      const ci = new Date(document.getElementById('bkCheckIn').value);
      const co = new Date(document.getElementById('bkCheckOut').value);
      const n  = Math.max(1, Math.round((co-ci)/86400000));
      document.getElementById('bkTotal').textContent =
        n+' nights × $'+selectedRoom.price+' = $'+(n*selectedRoom.price).toLocaleString()+' total';
    }
    document.getElementById('bkCheckIn')?.addEventListener('change', updateBkTotal);
    document.getElementById('bkCheckOut')?.addEventListener('change', updateBkTotal);

    async function confirmBooking(){
      const btn = event.target.closest('button');
      btn.innerHTML='<i class="fas fa-spinner fa-spin mr-2"></i> Processing…'; btn.disabled=true;
      try{
        const res = await axios.post('/api/bookings',{
          room: selectedRoom.number, guestName:'James Richardson', guestId:1,
          checkIn: document.getElementById('bkCheckIn').value,
          checkOut: document.getElementById('bkCheckOut').value,
          guests:2, specialRequests:'',
        });
        btn.innerHTML='<i class="fas fa-check-circle mr-2"></i> Confirmed! Ref: '+res.data.ref;
        btn.style.background='linear-gradient(135deg,#10B981,#059669)';
        setTimeout(()=>{ closeModal('bookingModal'); showToast('Booking confirmed! Ref: '+res.data.ref,'success'); btn.innerHTML='<i class="fas fa-check-circle"></i> Confirm Reservation'; btn.disabled=false; }, 1800);
      }catch(e){ btn.innerHTML='Error — Try Again'; btn.disabled=false; }
    }

    async function updateStatus(id, status, number){
      try{
        await axios.patch('/api/rooms/'+id+'/status', {status});
        showToast('Room '+number+' status updated to: '+status, 'success');
      }catch(e){ showToast('Failed to update room status','error'); }
    }

    function assignRoom(num){ showToast('Assignment form for Room '+num+' — feature available in full release.','info'); }

    function closeModal(id){ document.getElementById(id).style.display='none'; }
  </script>
  `

  return c.html(layout(viewTitle[role], content, scripts))
}
