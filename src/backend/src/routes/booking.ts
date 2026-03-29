import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'
import type { Role } from './layout'

const getRole = (c: Context): Role => {
  const r = c.req.query('role') as Role
  return r === 'admin' || r === 'staff' ? r : 'guest'
}

export const bookingPage = (c: Context) => {
  const role = getRole(c)

  const viewTitle: Record<Role,string> = {
    guest: 'My Reservations',
    staff: 'Reservations Management',
    admin: 'All Bookings & Reports',
  }
  const viewSub: Record<Role,string> = {
    guest: 'Manage your bookings and check availability',
    staff: 'View and manage all guest reservations',
    admin: 'Full booking oversight and analytics',
  }

  const content = `
  <div class="flex">
    ${sidebar(role === 'guest' ? 'My Bookings' : 'Reservations', role)}
    <div class="main-content w-full">
      ${topBar(viewTitle[role], viewSub[role], role)}
      <div class="p-8">

        <!-- Tab bar -->
        <div class="inline-flex gap-1 p-1 rounded-xl mb-8" style="background:rgba(201,169,110,.1);">
          <button class="tab-btn active text-sm" id="tab-list"     onclick="switchTab('list')">
            ${role==='guest'?'My Reservations':'All Bookings'}
          </button>
          <button class="tab-btn text-sm" id="tab-calendar" onclick="switchTab('calendar')">
            Availability Calendar
          </button>
          ${role !== 'guest' ? `
          <button class="tab-btn text-sm" id="tab-new" onclick="switchTab('new')">
            New Booking
          </button>` : ''}
        </div>

        <!-- ══ BOOKINGS LIST ══ -->
        <div id="panel-list">
          <!-- KPI cards -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            ${role === 'guest' ? `
            ${[
              {label:'Active Bookings', val:'2',   icon:'fa-calendar-check', color:'#10B981'},
              {label:'Total Stays',     val:'8',   icon:'fa-hotel',          color:'#3B82F6'},
              {label:'Nights Booked',  val:'21',   icon:'fa-moon',           color:'#C9A96E'},
              {label:'Loyalty Points', val:'2,840',icon:'fa-star',           color:'#F59E0B'},
            ].map(s=>`
            <div class="stat-card flex items-center gap-4">
              <div class="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style="background:${s.color}15;">
                <i class="fas ${s.icon} text-sm" style="color:${s.color};"></i>
              </div>
              <div>
                <p class="text-xl font-bold">${s.val}</p>
                <p class="text-xs text-gray-500">${s.label}</p>
              </div>
            </div>`).join('')}` : `
            ${[
              {label:'Total Bookings',   id:'kpi-total',  color:'#6B7280'},
              {label:'Confirmed',        id:'kpi-conf',   color:'#10B981'},
              {label:'Checked In',       id:'kpi-ci',     color:'#3B82F6'},
              {label:'Pending',          id:'kpi-pend',   color:'#F59E0B'},
            ].map(s=>`
            <div class="stat-card text-center">
              <p class="text-2xl font-bold" id="${s.id}" style="color:${s.color};">—</p>
              <p class="text-xs text-gray-500 mt-1">${s.label}</p>
            </div>`).join('')}`}
          </div>

          <div class="luxury-card p-6">
            <div class="flex items-center justify-between mb-5 flex-wrap gap-3">
              <h3 class="font-display text-lg font-bold">${role==='guest'?'My Bookings':'All Reservations'}</h3>
              <div class="flex gap-3 flex-wrap">
                ${role !== 'guest' ? `
                <input type="text" placeholder="Search guest…" id="searchGuest" oninput="renderBookings()" class="input-field text-sm w-40">
                <select id="statusFilter" onchange="renderBookings()" class="input-field text-sm w-36">
                  <option value="">All Status</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked-in">Checked In</option>
                  <option value="pending">Pending</option>
                  <option value="checked-out">Checked Out</option>
                  <option value="cancelled">Cancelled</option>
                </select>` : `
                <a href="${withRole('/rooms', role)}" class="gold-btn text-sm px-4 py-2 flex items-center gap-2">
                  <i class="fas fa-plus"></i> New Booking
                </a>`}
              </div>
            </div>
            <div id="bookingsList" class="space-y-3">
              <div class="text-center py-8 text-gray-400 text-sm">Loading bookings…</div>
            </div>
          </div>
        </div>

        <!-- ══ AVAILABILITY CALENDAR ══ -->
        <div id="panel-calendar" style="display:none;">
          <div class="luxury-card p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="font-display text-lg font-bold">Availability Calendar</h3>
              <div class="flex items-center gap-3">
                <button onclick="prevMonth()" class="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50" style="border-color:#E5E7EB;">
                  <i class="fas fa-chevron-left text-xs"></i>
                </button>
                <span class="font-semibold text-sm w-32 text-center" id="calTitle">March 2026</span>
                <button onclick="nextMonth()" class="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50" style="border-color:#E5E7EB;">
                  <i class="fas fa-chevron-right text-xs"></i>
                </button>
              </div>
            </div>
            <div class="flex gap-4 mb-4 text-xs flex-wrap">
              <span class="flex items-center gap-1.5"><span class="w-4 h-4 rounded" style="background:linear-gradient(135deg,#C9A96E,#A0783A);"></span>Selected</span>
              <span class="flex items-center gap-1.5"><span class="w-4 h-4 rounded bg-blue-100"></span>In Range</span>
              <span class="flex items-center gap-1.5"><span class="w-4 h-4 rounded bg-red-100 border border-red-200"></span>Booked</span>
              <span class="flex items-center gap-1.5"><span class="w-4 h-4 rounded border-2" style="border-color:#C9A96E;"></span>Today</span>
            </div>
            <div id="calGrid" class="mb-4"></div>
            <div id="calSel" class="p-4 rounded-xl text-sm text-center text-gray-500" style="background:var(--cream);border:1px solid rgba(201,169,110,.2);">
              Click a date to start your selection
            </div>
            <div id="calRooms" class="mt-4" style="display:none;">
              <h4 class="font-semibold text-sm mb-3">Available for selected dates:</h4>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                ${[['Standard','$150',5],['Deluxe','$250',3],['Suite','$450',2],['Presidential','$900',1]].map(([t,p,n])=>`
                <a href="${withRole('/rooms', role)}"
                   class="p-3 rounded-xl border text-center hover:shadow-md transition-all"
                   style="border-color:rgba(201,169,110,.2);">
                  <p class="font-semibold text-sm">${t}</p>
                  <p class="text-xs text-gray-500 mt-1">${p}/night</p>
                  <span class="badge text-xs status-available mt-2 block text-center">${n} available</span>
                </a>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- ══ NEW BOOKING (staff/admin) ══ -->
        ${role !== 'guest' ? `
        <div id="panel-new" style="display:none;">
          <div class="luxury-card p-6 max-w-2xl">
            <h3 class="font-display text-lg font-bold mb-5">Create New Reservation</h3>
            <form id="newBookingForm" onsubmit="createBooking(event)" class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="text-xs font-semibold text-gray-500 block mb-1.5">Guest Name *</label>
                  <input name="guestName" type="text" placeholder="Full name" class="input-field text-sm" required>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-500 block mb-1.5">Room Number *</label>
                  <select name="room" class="input-field text-sm" required>
                    <option value="">Select room…</option>
                    ${['101 – Standard','103 – Standard','203 – Deluxe','204 – Deluxe','301 – Suite','303 – Suite','401 – Presidential','402 – Presidential'].map(r=>
                      `<option value="${r.split(' ')[0]}">${r}</option>`
                    ).join('')}
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="text-xs font-semibold text-gray-500 block mb-1.5">Check-in *</label>
                  <input name="checkIn" type="date" class="input-field text-sm" value="2026-03-12" required>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-500 block mb-1.5">Check-out *</label>
                  <input name="checkOut" type="date" class="input-field text-sm" value="2026-03-15" required>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="text-xs font-semibold text-gray-500 block mb-1.5">Guests</label>
                  <select name="guests" class="input-field text-sm">
                    <option>1</option><option selected>2</option><option>3</option><option>4</option>
                  </select>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-500 block mb-1.5">Payment</label>
                  <select name="payment" class="input-field text-sm">
                    <option>Credit Card</option><option>Cash</option><option>Pre-paid</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-500 block mb-1.5">Special Requests</label>
                <textarea name="specialRequests" placeholder="Any special requests…" class="input-field text-sm" rows="2" style="resize:none;"></textarea>
              </div>
              <button type="submit" class="gold-btn flex items-center gap-2">
                <i class="fas fa-calendar-check"></i> Create Reservation
              </button>
            </form>
          </div>
        </div>` : ''}

      </div>
    </div>
  </div>

  <!-- Booking Detail Modal -->
  <div id="detailModal" class="modal-overlay" style="display:none;">
    <div class="modal-content" style="max-width:520px;">
      <div class="flex items-center justify-between mb-5">
        <h3 class="font-display text-xl font-bold">Booking Details</h3>
        <button onclick="document.getElementById('detailModal').style.display='none'" class="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
      </div>
      <div id="detailBody"></div>
    </div>
  </div>

  ${eliteFloatingChat()}
  ${toastScript()}
  `

  const scripts = `
  <script>
    const ROLE = '${role}';
    let allBookings = [];
    let checkInDate = null, checkOutDate = null;
    let currentCal  = new Date(2026, 2, 1);

    // booked days (mock)
    const bookedDays = [9,10,11,12,15,16].map(d=>new Date(2026,2,d).toDateString());

    // ── load bookings ──────────────────────────────────────────
    async function loadBookings(){
      try{
        const url = ROLE==='guest' ? '/api/bookings?guestId=1' : '/api/bookings';
        const res = await axios.get(url);
        allBookings = res.data.bookings || [];
        renderBookings();

        if(ROLE !== 'guest'){
          const st = res.data;
          document.getElementById('kpi-total').textContent = allBookings.length;
          document.getElementById('kpi-conf').textContent  = allBookings.filter(b=>b.status==='confirmed').length;
          document.getElementById('kpi-ci').textContent    = allBookings.filter(b=>b.status==='checked-in').length;
          document.getElementById('kpi-pend').textContent  = allBookings.filter(b=>b.status==='pending').length;
        }
      }catch(e){ console.error(e); }
    }

    function renderBookings(){
      const q  = document.getElementById('searchGuest')?.value?.toLowerCase() || '';
      const sf = document.getElementById('statusFilter')?.value || '';
      let list = allBookings;
      if(q)  list = list.filter(b=>b.guestName.toLowerCase().includes(q));
      if(sf) list = list.filter(b=>b.status===sf);

      const container = document.getElementById('bookingsList');
      if(!list.length){ container.innerHTML='<div class="text-center py-10 text-gray-400 text-sm">No bookings found.</div>'; return; }

      const icons = {Standard:'🛏',Deluxe:'🌊',Suite:'⭐',Presidential:'👑'};
      container.innerHTML = list.map(b=>\`
        <div class="border rounded-2xl overflow-hidden hover:shadow-md transition-all" style="border-color:#F0F0F0;">
          <div class="flex items-stretch">
            <div class="w-20 flex-shrink-0 flex items-center justify-center text-3xl"
                 style="background:\${b.roomType==='Presidential'?'rgba(124,58,237,.08)':b.roomType==='Suite'?'rgba(201,169,110,.08)':b.roomType==='Deluxe'?'rgba(37,99,235,.08)':'rgba(107,114,128,.08)'}">
              \${icons[b.roomType]||'🛏'}
            </div>
            <div class="flex-1 p-4">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <h4 class="font-semibold text-sm">\${b.roomType} Room \${b.room}</h4>
                    <span class="badge text-xs \${b.status==='checked-in'?'status-checked-in':b.status==='confirmed'?'status-confirmed':b.status==='pending'?'status-pending':b.status==='cancelled'?'status-occupied':'bg-gray-100 text-gray-600'}">\${b.status}</span>
                    \${b.paid?'<span class="badge text-xs" style="background:rgba(16,185,129,.1);color:#059669;">Paid</span>':'<span class="badge text-xs status-pending">Unpaid</span>'}
                  </div>
                  \${ROLE!=='guest'?'<p class="text-xs font-semibold text-gray-700 mt-0.5">'+b.guestName+'</p>':''}
                  <p class="text-xs text-gray-500 mt-0.5">
                    <i class="fas fa-calendar mr-1"></i>\${b.checkIn} → \${b.checkOut} · \${b.nights} nights
                  </p>
                  <p class="text-xs text-gray-400 mt-0.5">Ref: \${b.ref}</p>
                </div>
                <div class="text-right">
                  <p class="text-xl font-bold">$\${b.amount.toLocaleString()}</p>
                  <p class="text-xs text-gray-400">$\${Math.round(b.amount/b.nights)}/night</p>
                </div>
              </div>
            </div>
            <div class="flex flex-col gap-1 p-3 justify-center flex-shrink-0" style="background:#FAFAFA;border-left:1px solid #F0F0F0;">
              <button onclick='showDetail(\${JSON.stringify(b)})'
                      class="text-xs px-3 py-1.5 rounded-lg font-medium" style="background:rgba(59,130,246,.1);color:#2563EB;">View</button>
              \${b.status!=='completed'&&b.status!=='cancelled'&&b.status!=='checked-out'?
                '<button onclick="changeStatus('+b.id+',\\'cancelled\\')" class="text-xs px-3 py-1.5 rounded-lg font-medium" style="background:rgba(239,68,68,.1);color:#EF4444;">Cancel</button>' :
                '<button class="text-xs px-3 py-1.5 rounded-lg font-medium" style="background:rgba(107,114,128,.1);color:#6B7280;">Invoice</button>'
              }
              \${ROLE!=='guest'&&b.status==='confirmed'?'<button onclick="changeStatus('+b.id+',\\'checked-in\\')" class="text-xs px-3 py-1.5 rounded-lg font-medium" style="background:rgba(16,185,129,.1);color:#059669;">Check In</button>':''}
              \${ROLE!=='guest'&&b.status==='checked-in'?'<button onclick="changeStatus('+b.id+',\\'checked-out\\')" class="text-xs px-3 py-1.5 rounded-lg font-medium" style="background:rgba(107,114,128,.1);color:#6B7280;">Check Out</button>':''}
            </div>
          </div>
        </div>
      \`).join('');
    }

    async function changeStatus(id, status){
      try{
        await axios.patch('/api/bookings/'+id+'/status', {status});
        showToast('Booking status updated to: '+status, 'success');
        loadBookings();
      }catch(e){ showToast('Failed to update status','error'); }
    }

    function showDetail(b){
      const icons = {Standard:'🛏',Deluxe:'🌊',Suite:'⭐',Presidential:'👑'};
      document.getElementById('detailBody').innerHTML = \`
        <div class="flex items-center gap-4 mb-5 p-4 rounded-xl" style="background:var(--cream);">
          <span class="text-4xl">\${icons[b.roomType]||'🛏'}</span>
          <div>
            <p class="font-display font-bold">\${b.roomType} Room \${b.room}</p>
            <p class="text-sm text-gray-500">Ref: \${b.ref}</p>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3 text-sm mb-4">
          <div class="p-3 rounded-xl bg-gray-50"><p class="text-xs text-gray-400">Guest</p><p class="font-semibold">\${b.guestName}</p></div>
          <div class="p-3 rounded-xl bg-gray-50"><p class="text-xs text-gray-400">Status</p>
            <span class="badge \${b.status==='checked-in'?'status-checked-in':b.status==='confirmed'?'status-confirmed':'status-pending'}">\${b.status}</span></div>
          <div class="p-3 rounded-xl bg-gray-50"><p class="text-xs text-gray-400">Check-in</p><p class="font-semibold">\${b.checkIn}</p></div>
          <div class="p-3 rounded-xl bg-gray-50"><p class="text-xs text-gray-400">Check-out</p><p class="font-semibold">\${b.checkOut}</p></div>
          <div class="p-3 rounded-xl bg-gray-50"><p class="text-xs text-gray-400">Nights</p><p class="font-semibold">\${b.nights}</p></div>
          <div class="p-3 rounded-xl bg-gray-50"><p class="text-xs text-gray-400">Guests</p><p class="font-semibold">\${b.guests}</p></div>
          <div class="p-3 rounded-xl bg-gray-50 col-span-2"><p class="text-xs text-gray-400">Total Amount</p><p class="font-bold text-xl">$\${b.amount.toLocaleString()}</p></div>
        </div>
        \${b.specialRequests?'<div class="p-3 rounded-xl bg-yellow-50 border border-yellow-100 text-xs text-yellow-800 mb-3">📝 '+b.specialRequests+'</div>':''}
      \`;
      document.getElementById('detailModal').style.display='flex';
    }

    // ── new booking form (staff/admin) ─────────────────────────
    async function createBooking(e){
      e.preventDefault();
      const btn = e.target.querySelector('button[type=submit]');
      const fd  = new FormData(e.target);
      btn.innerHTML='<i class="fas fa-spinner fa-spin mr-2"></i>Creating…'; btn.disabled=true;
      try{
        const res = await axios.post('/api/bookings',{
          guestName:   fd.get('guestName'),
          room:        fd.get('room'),
          checkIn:     fd.get('checkIn'),
          checkOut:    fd.get('checkOut'),
          guests:      parseInt(fd.get('guests')),
          specialRequests: fd.get('specialRequests'),
        });
        showToast('Reservation created! Ref: '+res.data.ref,'success');
        e.target.reset();
        loadBookings();
        switchTab('list');
      }catch(err){
        const msg = err.response?.data?.message || 'Failed to create booking';
        showToast(msg,'error');
      } finally { btn.innerHTML='<i class="fas fa-calendar-check mr-2"></i>Create Reservation'; btn.disabled=false; }
    }

    // ── tab switcher ───────────────────────────────────────────
    function switchTab(tab){
      ['list','calendar','new'].forEach(t=>{
        const p=document.getElementById('panel-'+t);
        const b=document.getElementById('tab-'+t);
        if(p) p.style.display = t===tab ? 'block' : 'none';
        if(b) b.classList.toggle('active', t===tab);
      });
      if(tab==='calendar') renderCal();
    }

    // ── calendar ───────────────────────────────────────────────
    function renderCal(){
      const y=currentCal.getFullYear(), m=currentCal.getMonth();
      const first=new Date(y,m,1).getDay(), days=new Date(y,m+1,0).getDate();
      const today=new Date();
      const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
      document.getElementById('calTitle').textContent=months[m]+' '+y;

      let html='<div class="grid grid-cols-7 gap-1 mb-2">';
      ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d=>html+='<div class="text-center text-xs font-semibold text-gray-400 py-1.5">'+d+'</div>');
      html+='</div><div class="grid grid-cols-7 gap-1">';
      for(let i=0;i<first;i++) html+='<div></div>';
      for(let d=1;d<=days;d++){
        const date=new Date(y,m,d);
        const isToday=date.toDateString()===today.toDateString();
        const isBooked=bookedDays.includes(date.toDateString());
        const isSel=(checkInDate&&date.toDateString()===checkInDate.toDateString())||(checkOutDate&&date.toDateString()===checkOutDate.toDateString());
        const isRange=checkInDate&&checkOutDate&&date>checkInDate&&date<checkOutDate;
        const isPast=date<today;

        let cls='', sty='';
        if(isSel)   { cls='rounded-lg text-white text-xs w-9 h-9 flex items-center justify-center mx-auto cursor-pointer'; sty='background:linear-gradient(135deg,#C9A96E,#A0783A);'; }
        else if(isRange) { cls='rounded-lg text-xs w-9 h-9 flex items-center justify-center mx-auto cursor-pointer bg-blue-50 text-blue-700'; }
        else if(isToday) { cls='rounded-lg text-xs w-9 h-9 flex items-center justify-center mx-auto font-bold cursor-pointer'; sty='border:2px solid #C9A96E;color:#C9A96E;'; }
        else if(isBooked){ cls='rounded-lg text-xs w-9 h-9 flex items-center justify-center mx-auto cursor-not-allowed'; sty='background:rgba(239,68,68,.08);color:#EF4444;'; }
        else if(isPast)  { cls='text-xs w-9 h-9 flex items-center justify-center mx-auto text-gray-300 cursor-not-allowed'; }
        else             { cls='rounded-lg text-xs w-9 h-9 flex items-center justify-center mx-auto cursor-pointer hover:bg-amber-50'; }

        html+='<div class="'+cls+'" style="'+sty+'"'+ (!isBooked&&!isPast?' onclick="selectCalDay('+d+')"':'')+'>'+d+'</div>';
      }
      html+='</div>';
      document.getElementById('calGrid').innerHTML=html;
    }

    function selectCalDay(day){
      const y=currentCal.getFullYear(),m=currentCal.getMonth();
      const date=new Date(y,m,day);
      if(!checkInDate||(checkInDate&&checkOutDate)){ checkInDate=date; checkOutDate=null; }
      else if(date>checkInDate){ checkOutDate=date; }
      else { checkInDate=date; checkOutDate=null; }
      renderCal(); updateCalSel();
    }

    function updateCalSel(){
      const sel=document.getElementById('calSel');
      const rooms=document.getElementById('calRooms');
      if(checkInDate&&checkOutDate){
        const n=Math.round((checkOutDate-checkInDate)/86400000);
        sel.innerHTML='<div class="flex items-center justify-between"><b>'+
          checkInDate.toLocaleDateString('en-US',{month:'short',day:'numeric'})+
          ' → '+checkOutDate.toLocaleDateString('en-US',{month:'short',day:'numeric'})+
          ' ('+n+' nights)</b><a href="${withRole('/rooms', role)}" class="gold-btn text-xs px-4 py-2">Book Now</a></div>';
        rooms.style.display='block';
      } else if(checkInDate){
        sel.innerHTML='<span style="color:#C9A96E;">Check-in: '+checkInDate.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+'</span> — Select check-out date';
        rooms.style.display='none';
      }
    }

    function prevMonth(){ currentCal.setMonth(currentCal.getMonth()-1); renderCal(); }
    function nextMonth(){ currentCal.setMonth(currentCal.getMonth()+1); renderCal(); }

    // ── init ───────────────────────────────────────────────────
    loadBookings();
  </script>
  `

  return c.html(layout(viewTitle[role], content, scripts))
}
