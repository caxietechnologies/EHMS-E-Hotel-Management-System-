// ─────────────────────────────────────────────────────────────────────────────
//  Elite BOT  –  Shared layout helpers
//  Role is read from the ?role= query-string and threaded through every link
//  so navigating between pages NEVER drops the user's role context.
// ─────────────────────────────────────────────────────────────────────────────

export type Role = 'guest' | 'staff' | 'admin'

// ── Per-role nav definitions ─────────────────────────────────────────────────
const NAV: Record<Role, { href: string; icon: string; label: string }[]> = {
  guest: [
    { href: '/guest-dashboard', icon: 'fa-th-large',        label: 'My Dashboard'   },
    { href: '/rooms',           icon: 'fa-bed',              label: 'Browse Rooms'   },
    { href: '/booking',         icon: 'fa-calendar-check',   label: 'My Bookings'    },
    { href: '/chat',            icon: 'fa-comments',         label: 'Support Chat'   },
  ],
  staff: [
    { href: '/frontdesk',       icon: 'fa-th-large',         label: 'Front Desk'        },
    { href: '/rooms',           icon: 'fa-bed',              label: 'Room Management'   },
    { href: '/housekeeping',    icon: 'fa-broom',            label: 'Housekeeping'      },
    { href: '/booking',         icon: 'fa-calendar',         label: 'Reservations'      },
    { href: '/chat',            icon: 'fa-comments',         label: 'Guest Messages'    },
  ],
  admin: [
    { href: '/admin',           icon: 'fa-chart-line',       label: 'Analytics'         },
    { href: '/rooms',           icon: 'fa-bed',              label: 'Room Management'   },
    { href: '/booking',         icon: 'fa-calendar',         label: 'All Reservations'  },
    { href: '/housekeeping',    icon: 'fa-broom',            label: 'Housekeeping'      },
    { href: '/frontdesk',       icon: 'fa-concierge-bell',   label: 'Front Desk'        },
    { href: '/chat',            icon: 'fa-comments',         label: 'Communications'    },
  ],
}

const ROLE_LABELS: Record<Role, string> = {
  guest: 'Guest Portal',
  staff: 'Front Desk Staff',
  admin: 'Administrator',
}

const ROLE_USERS: Record<Role, { initials: string; name: string; title: string }> = {
  guest: { initials: 'JR', name: 'James Richardson', title: 'Hotel Guest'       },
  staff: { initials: 'FD', name: 'Front Desk',        title: 'Staff Member'     },
  admin: { initials: 'AM', name: 'Alex Morgan',        title: 'Hotel Manager'   },
}

// ── Append ?role= to every internal href ─────────────────────────────────────
export const withRole = (href: string, role: Role) =>
  href + (href.includes('?') ? '&' : '?') + 'role=' + role

// ── HTML page wrapper ────────────────────────────────────────────────────────
export const layout = (title: string, content: string, scripts = '') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | Elite BOT</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');
    :root{--gold:#C9A96E;--gold-light:#E8D5B0;--gold-dark:#A0783A;--cream:#FAF7F2;--charcoal:#2C2C2C;--charcoal-light:#4A4A4A;}
    *{box-sizing:border-box;}
    body{font-family:'Inter',sans-serif;background:var(--cream);color:var(--charcoal);}
    .font-display{font-family:'Playfair Display',serif;}
    .gold-gradient{background:linear-gradient(135deg,#C9A96E 0%,#E8D5B0 50%,#C9A96E 100%);}
    .luxury-card{background:white;border:1px solid rgba(201,169,110,.2);border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,.06);transition:all .3s ease;}
    .luxury-card:hover{box-shadow:0 8px 40px rgba(0,0,0,.12);transform:translateY(-2px);}
    .gold-btn{background:linear-gradient(135deg,#C9A96E,#A0783A);color:white;border:none;border-radius:8px;padding:12px 24px;font-weight:600;cursor:pointer;transition:all .3s ease;letter-spacing:.5px;text-decoration:none;display:inline-flex;align-items:center;}
    .gold-btn:hover{background:linear-gradient(135deg,#A0783A,#7A5A2A);transform:translateY(-1px);box-shadow:0 4px 16px rgba(160,120,58,.4);}
    .dark-btn{background:linear-gradient(135deg,#2C2C2C,#4A4A4A);color:white;border:none;border-radius:8px;padding:12px 24px;font-weight:600;cursor:pointer;transition:all .3s ease;}
    .sidebar{background:linear-gradient(180deg,#1e1e1e 0%,#111 100%);min-height:100vh;width:260px;position:fixed;left:0;top:0;z-index:100;transition:all .3s ease;display:flex;flex-direction:column;}
    .main-content{margin-left:260px;min-height:100vh;background:var(--cream);}
    .nav-item{padding:11px 16px;border-radius:10px;cursor:pointer;transition:all .3s ease;color:rgba(255,255,255,.6);display:flex;align-items:center;gap:12px;font-size:13.5px;font-weight:500;text-decoration:none;margin:2px 8px;}
    .nav-item:hover{background:rgba(201,169,110,.15);color:#C9A96E;}
    .nav-item.active{background:rgba(201,169,110,.2);color:#C9A96E;border-left:3px solid #C9A96E;}
    .stat-card{background:white;border-radius:16px;padding:24px;border:1px solid rgba(201,169,110,.15);box-shadow:0 2px 12px rgba(0,0,0,.05);transition:all .3s ease;}
    .stat-card:hover{transform:translateY(-3px);box-shadow:0 8px 30px rgba(0,0,0,.1);}
    .input-field{width:100%;padding:11px 14px;border:1.5px solid rgba(201,169,110,.3);border-radius:10px;background:white;font-size:14px;transition:all .3s ease;color:var(--charcoal);outline:none;}
    .input-field:focus{border-color:#C9A96E;box-shadow:0 0 0 3px rgba(201,169,110,.15);}
    .room-card{background:white;border-radius:20px;overflow:hidden;border:1px solid rgba(201,169,110,.15);transition:all .4s ease;box-shadow:0 4px 16px rgba(0,0,0,.06);}
    .room-card:hover{transform:translateY(-6px);box-shadow:0 16px 48px rgba(0,0,0,.14);}
    .notification-badge{position:absolute;top:-4px;right:-4px;background:#EF4444;color:white;border-radius:50%;width:18px;height:18px;font-size:10px;display:flex;align-items:center;justify-content:center;font-weight:700;}
    .chat-bubble-bot{background:linear-gradient(135deg,#2C2C2C,#4A4A4A);color:white;border-radius:18px 18px 18px 4px;padding:12px 16px;max-width:80%;font-size:13.5px;line-height:1.65;}
    .chat-bubble-user{background:linear-gradient(135deg,#C9A96E,#A0783A);color:white;border-radius:18px 18px 4px 18px;padding:12px 16px;max-width:80%;font-size:13.5px;margin-left:auto;}
    .animate-fade-in{animation:fadeIn .45s ease forwards;}
    @keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
    .animate-slide-in{animation:slideIn .5s ease forwards;}
    @keyframes slideIn{from{opacity:0;transform:translateX(-18px);}to{opacity:1;transform:translateX(0);}}
    @keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-18px);}}
    .status-available{background:#D1FAE5;color:#065F46;}
    .status-occupied{background:#FEE2E2;color:#991B1B;}
    .status-cleaning{background:#FEF3C7;color:#92400E;}
    .status-maintenance{background:#F3E8FF;color:#6B21A8;}
    .status-confirmed{background:#D1FAE5;color:#065F46;}
    .status-pending{background:#FEF3C7;color:#92400E;}
    .status-checked-in{background:#DBEAFE;color:#1E40AF;}
    .badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:99px;font-size:11.5px;font-weight:600;}
    .progress-bar{background:rgba(201,169,110,.2);border-radius:99px;overflow:hidden;height:8px;}
    .progress-fill{height:8px;background:linear-gradient(90deg,#C9A96E,#A0783A);border-radius:99px;transition:width 1s ease;}
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);}
    .modal-content{background:white;border-radius:20px;padding:32px;max-width:500px;width:90%;animation:modalIn .3s ease;}
    @keyframes modalIn{from{opacity:0;transform:scale(.92);}to{opacity:1;transform:scale(1);}}
    .tab-btn{padding:7px 18px;border-radius:8px;font-weight:500;cursor:pointer;transition:all .3s;border:none;background:transparent;color:#6B7280;}
    .tab-btn.active{background:linear-gradient(135deg,#C9A96E,#A0783A);color:white;}
    .star-rating{color:#F59E0B;}
    .timeline-line{position:absolute;left:20px;top:0;bottom:0;width:2px;background:linear-gradient(180deg,#C9A96E,rgba(201,169,110,.1));}
    .floating-elite{position:fixed;bottom:28px;right:28px;z-index:1000;}
    .elite-chat-btn{width:58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#C9A96E,#A0783A);color:white;border:none;cursor:pointer;font-size:22px;box-shadow:0 6px 24px rgba(160,120,58,.4);transition:all .3s;display:flex;align-items:center;justify-content:center;}
    .elite-chat-btn:hover{transform:scale(1.1);box-shadow:0 10px 32px rgba(160,120,58,.5);}
    .elite-chat-window{position:fixed;bottom:100px;right:28px;width:360px;height:500px;background:white;border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.2);z-index:1000;display:flex;flex-direction:column;overflow:hidden;animation:chatUp .3s ease;}
    @keyframes chatUp{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:translateY(0);}}
    ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:#f1f1f1;}::-webkit-scrollbar-thumb{background:#C9A96E;border-radius:3px;}
    @media(max-width:768px){.sidebar{transform:translateX(-100%);}.sidebar.open{transform:translateX(0);}.main-content{margin-left:0;}}
    /* Role accent colours */
    .role-guest   .nav-item.active,.role-guest   .nav-item:hover{color:#C9A96E;background:rgba(201,169,110,.18);}
    .role-staff   .nav-item.active,.role-staff   .nav-item:hover{color:#60A5FA;background:rgba(96,165,250,.15);}
    .role-admin   .nav-item.active,.role-admin   .nav-item:hover{color:#A78BFA;background:rgba(167,139,250,.15);}
    .role-staff   .nav-item.active{border-left-color:#60A5FA;}
    .role-admin   .nav-item.active{border-left-color:#A78BFA;}
  </style>
</head>
<body>
${content}
${scripts}
</body>
</html>
`

// ── Sidebar ──────────────────────────────────────────────────────────────────
export const sidebar = (activeLabel: string, role: Role) => {
  const items   = NAV[role]
  const user    = ROLE_USERS[role]
  const roleTag = ROLE_LABELS[role]

  return `
  <div class="sidebar role-${role}" id="sidebar">
    <!-- Logo -->
    <div class="p-5 border-b" style="border-color:rgba(255,255,255,.08);">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center flex-shrink-0">
          <i class="fas fa-crown text-white text-sm"></i>
        </div>
        <div>
          <h1 class="font-display text-white font-bold text-lg leading-none">Elite BOT</h1>
          <p class="text-xs mt-0.5" style="color:#C9A96E;">${roleTag}</p>
        </div>
      </div>
    </div>

    <!-- User pill -->
    <div class="px-4 pt-4">
      <div class="flex items-center gap-3 p-3 rounded-xl mb-2" style="background:rgba(255,255,255,.06);">
        <div class="w-9 h-9 rounded-full gold-gradient flex items-center justify-center text-white font-bold text-xs flex-shrink-0">${user.initials}</div>
        <div class="overflow-hidden">
          <p class="text-white text-sm font-semibold truncate">${user.name}</p>
          <p class="text-xs truncate" style="color:rgba(255,255,255,.4);">${user.title}</p>
        </div>
      </div>
      <p class="text-xs font-semibold uppercase tracking-widest px-2 mt-3 mb-1" style="color:rgba(255,255,255,.25);">Menu</p>
    </div>

    <!-- Nav items (role-scoped hrefs) -->
    <nav class="flex-1 px-2 pb-4 overflow-y-auto">
      ${items.map(item => `
        <a href="${withRole(item.href, role)}"
           class="nav-item ${activeLabel === item.label ? 'active' : ''}">
          <i class="fas ${item.icon} w-5 text-center text-sm"></i>
          <span>${item.label}</span>
        </a>
      `).join('')}
    </nav>

    <!-- Bottom: switch role + logout -->
    <div class="px-4 pb-5 border-t pt-4" style="border-color:rgba(255,255,255,.08);">
      <div class="mb-2">
        <p class="text-xs font-semibold uppercase tracking-widest px-2 mb-2" style="color:rgba(255,255,255,.25);">Switch Portal</p>
        <div class="grid grid-cols-3 gap-1">
          ${([['guest','/guest-dashboard','fa-user','#C9A96E'],['staff','/frontdesk','fa-concierge-bell','#60A5FA'],['admin','/admin','fa-chart-line','#A78BFA']] as [Role,string,string,string][]).map(([r,href,ico,col])=>`
          <a href="${withRole(href,r)}" title="${r}" class="flex flex-col items-center py-2 rounded-lg transition-all hover:scale-105 ${role===r?'ring-1':''}"
             style="background:${col}15;${role===r?`ring-color:${col};`:''}">
            <i class="fas ${ico} text-xs" style="color:${col};"></i>
            <span class="text-xs mt-1 capitalize" style="color:${col};">${r}</span>
          </a>`).join('')}
        </div>
      </div>
      <a href="/logout" class="nav-item mt-1" style="color:rgba(255,255,255,.4);">
        <i class="fas fa-sign-out-alt w-5 text-center text-sm"></i>
        <span>Logout</span>
      </a>
    </div>
  </div>
  `
}

// ── Top bar ──────────────────────────────────────────────────────────────────
export const topBar = (title: string, subtitle = '', role: Role = 'guest') => {
  const user = ROLE_USERS[role]
  const roleColors: Record<Role,string> = { guest:'#C9A96E', staff:'#3B82F6', admin:'#7C3AED' }
  const roleGrad: Record<Role,string>   = {
    guest: 'linear-gradient(135deg,#C9A96E,#A0783A)',
    staff: 'linear-gradient(135deg,#3B82F6,#1D4ED8)',
    admin: 'linear-gradient(135deg,#7C3AED,#5B21B6)',
  }
  return `
  <div class="sticky top-0 z-50 bg-white/96 backdrop-blur-sm border-b px-8 py-4 flex items-center justify-between"
       style="border-color:rgba(201,169,110,.18);">
    <div>
      <h2 class="font-display text-xl font-bold">${title}</h2>
      ${subtitle ? `<p class="text-xs text-gray-400 mt-0.5">${subtitle}</p>` : ''}
    </div>
    <div class="flex items-center gap-4">
      <!-- Role badge -->
      <span class="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold capitalize"
            style="background:${roleColors[role]}15;color:${roleColors[role]};">
        <i class="fas fa-circle text-xs" style="font-size:6px;"></i>${role} portal
      </span>
      <!-- Notification -->
      <div class="relative cursor-pointer">
        <i class="fas fa-bell text-gray-400 text-lg"></i>
        <span class="notification-badge">3</span>
      </div>
      <!-- Avatar -->
      <div class="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer"
           style="background:${roleGrad[role]};">
        ${user.initials}
      </div>
    </div>
  </div>
  `
}

// ── Floating Elite AI chat widget ────────────────────────────────────────────
export const eliteFloatingChat = () => `
<div class="floating-elite">
  <div id="eliteChatWindow" class="elite-chat-window" style="display:none;flex-direction:column;">
    <div class="p-4 flex items-center gap-3 flex-shrink-0" style="background:linear-gradient(135deg,#1e1e1e,#2C2C2C);">
      <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center flex-shrink-0">
        <i class="fas fa-robot text-white text-sm"></i>
      </div>
      <div class="flex-1">
        <p class="text-white font-semibold text-sm">Elite AI Assistant</p>
        <div class="flex items-center gap-1">
          <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <p class="text-xs" style="color:rgba(255,255,255,.5);">Online · Always here</p>
        </div>
      </div>
      <button onclick="toggleEliteChat()" class="text-white/50 hover:text-white text-lg leading-none">&times;</button>
    </div>

    <div class="flex-1 overflow-y-auto p-4 space-y-3" id="eliteChatMessages">
      <div class="flex gap-2">
        <div class="w-8 h-8 rounded-full gold-gradient flex-shrink-0 flex items-center justify-center">
          <i class="fas fa-robot text-white" style="font-size:10px;"></i>
        </div>
        <div class="chat-bubble-bot">
          Welcome to Elite BOT! ✨ I'm <strong>Elite</strong>, your personal AI concierge. How can I make your stay extraordinary?
        </div>
      </div>
    </div>

    <div class="p-3 border-t flex-shrink-0" style="border-color:rgba(201,169,110,.2);">
      <div class="flex gap-1 mb-2 flex-wrap">
        <button onclick="sendQuickMsg('Tell me about rooms')"       class="eliteChip">🛏 Rooms</button>
        <button onclick="sendQuickMsg('What amenities do you have')" class="eliteChip">🏊 Amenities</button>
        <button onclick="sendQuickMsg('How do I check in')"          class="eliteChip">🔑 Check-in</button>
      </div>
      <div class="flex gap-2">
        <input type="text" id="eliteChatInput" placeholder="Ask Elite anything…"
               class="flex-1 text-sm p-2 rounded-xl border outline-none"
               style="border-color:rgba(201,169,110,.3);"
               onkeydown="if(event.key==='Enter')sendEliteMessage()">
        <button onclick="sendEliteMessage()" class="gold-btn px-3 py-2 text-sm">
          <i class="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>
  </div>

  <button onclick="toggleEliteChat()" class="elite-chat-btn" title="Chat with Elite AI">
    <i class="fas fa-robot"></i>
  </button>
</div>
<style>
  .eliteChip{font-size:11px;padding:3px 10px;border-radius:99px;border:1px solid rgba(201,169,110,.35);color:#A0783A;background:none;cursor:pointer;}
  .eliteChip:hover{background:rgba(201,169,110,.12);}
</style>
<script>
  function toggleEliteChat(){
    const w=document.getElementById('eliteChatWindow');
    w.style.display=w.style.display==='none'?'flex':'none';
  }
  async function sendEliteMessage(){
    const inp=document.getElementById('eliteChatInput');
    const msg=inp.value.trim(); if(!msg)return; inp.value='';
    appendEliteMsg(msg,'user');
    try{
      const r=await axios.post('/api/chat',{message:msg});
      setTimeout(()=>appendEliteMsg(r.data.response,'bot'),500);
    }catch(e){
      setTimeout(()=>appendEliteMsg("I'm having trouble right now. Please try again!","bot"),500);
    }
  }
  function sendQuickMsg(m){document.getElementById('eliteChatInput').value=m;sendEliteMessage();}
  function appendEliteMsg(text,type){
    const c=document.getElementById('eliteChatMessages');
    const d=document.createElement('div');
    d.className='flex gap-2 animate-fade-in'+(type==='user'?' justify-end':'');
    const t=text.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
    d.innerHTML=type==='bot'
      ?'<div class="w-8 h-8 rounded-full gold-gradient flex-shrink-0 flex items-center justify-center"><i class="fas fa-robot text-white" style="font-size:10px;"></i></div><div class="chat-bubble-bot">'+t+'</div>'
      :'<div class="chat-bubble-user">'+t+'</div>';
    c.appendChild(d); c.scrollTop=c.scrollHeight;
  }
</script>
`

// ── Toast helper (injected once, called anywhere) ─────────────────────────────
export const toastScript = () => `
<script>
  function showToast(msg,type='success'){
    const t=document.createElement('div');
    t.className='fixed top-4 right-4 z-[9999] px-5 py-3 rounded-xl text-white text-sm font-medium shadow-xl animate-fade-in flex items-center gap-2';
    t.style.background=type==='success'?'linear-gradient(135deg,#10B981,#059669)':type==='error'?'linear-gradient(135deg,#EF4444,#DC2626)':'linear-gradient(135deg,#3B82F6,#2563EB)';
    t.innerHTML=(type==='success'?'<i class="fas fa-check-circle"></i> ':'<i class="fas fa-info-circle"></i> ')+msg;
    document.body.appendChild(t);
    setTimeout(()=>t.remove(),3500);
  }
</script>
`
