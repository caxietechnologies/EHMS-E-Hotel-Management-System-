import type { Context } from 'hono'
import { layout, eliteFloatingChat } from './layout'
import type { Role } from './layout'

export const logoutHandler = (c: Context) => {
  return c.redirect('/')
}

export const authPage = (c: Context) => {
  const isLogin = c.req.path.startsWith('/login')
  const role    = (c.req.query('role') || 'guest') as Role

  const roleConfig: Record<Role, { label:string; color:string; icon:string; redirect:string; demo:string; demoPass:string }> = {
    guest: { label:'Guest',           color:'#C9A96E', icon:'fa-user',            redirect:'/guest-dashboard?role=guest', demo:'guest@elite.com', demoPass:'guest123' },
    staff: { label:'Front Desk Staff',color:'#3B82F6', icon:'fa-concierge-bell',  redirect:'/frontdesk?role=staff',       demo:'staff@elite.com', demoPass:'staff123' },
    admin: { label:'Administrator',    color:'#7C3AED', icon:'fa-chart-line',      redirect:'/admin?role=admin',           demo:'admin@elite.com', demoPass:'admin123' },
  }
  const cfg = roleConfig[role]

  const content = `
  <div class="min-h-screen grid md:grid-cols-2">

    <!-- Left luxury panel -->
    <div class="hidden md:flex flex-col justify-between p-12 relative overflow-hidden"
         style="background:linear-gradient(135deg,#111 0%,#1e1e1e 60%,#2d1f0e 100%);">
      <div class="absolute inset-0" style="background:radial-gradient(ellipse at 30% 70%,rgba(201,169,110,.18) 0%,transparent 60%);"></div>

      <!-- Logo -->
      <a href="/" class="relative z-10 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
          <i class="fas fa-crown text-white text-sm"></i>
        </div>
        <span class="font-display text-white font-bold text-xl">Elite BOT</span>
      </a>

      <!-- Headline -->
      <div class="relative z-10">
        <div class="w-14 h-1 mb-6 rounded" style="background:linear-gradient(90deg,#C9A96E,transparent);"></div>
        <h2 class="font-display text-4xl font-bold text-white leading-tight mb-4">
          Experience<br>Luxury Like<br><span style="color:#C9A96E;">Never Before</span>
        </h2>
        <p class="mb-8 text-sm leading-relaxed" style="color:rgba(255,255,255,.5);">
          Elite BOT transforms hotel management with intelligent technology and warm, personalized hospitality.
        </p>
        <div class="space-y-3">
          ${[
            ['🏆','Award-winning luxury experience'],
            ['🤖','AI-powered 24/7 concierge service'],
            ['⚡','Instant bookings & confirmations'],
            ['💎','Premium rooms & exclusive amenities'],
          ].map(([ic,tx])=>`
          <div class="flex items-center gap-3">
            <span class="text-lg">${ic}</span>
            <span class="text-sm" style="color:rgba(255,255,255,.65);">${tx}</span>
          </div>`).join('')}
        </div>
      </div>

      <!-- Portal switcher -->
      <div class="relative z-10 flex gap-3">
        ${(['guest','staff','admin'] as Role[]).map(r=>`
        <a href="/${isLogin?'login':'signup'}?role=${r}"
           class="px-4 py-2 rounded-full text-xs font-semibold transition-all border"
           style="background:${r===role?`${roleConfig[r].color}25`:'transparent'};
                  color:${roleConfig[r].color};
                  border-color:${roleConfig[r].color}40;">
          ${r.charAt(0).toUpperCase()+r.slice(1)}
        </a>`).join('')}
      </div>
    </div>

    <!-- Right form panel -->
    <div class="flex items-center justify-center p-8 md:p-14" style="background:var(--cream);">
      <div class="w-full max-w-md animate-fade-in">

        <!-- Mobile logo -->
        <a href="/" class="flex md:hidden items-center gap-3 mb-8">
          <div class="w-9 h-9 rounded-xl gold-gradient flex items-center justify-center">
            <i class="fas fa-crown text-white text-xs"></i>
          </div>
          <span class="font-display text-xl font-bold">Elite BOT</span>
        </a>

        <!-- Role badge -->
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5"
             style="background:${cfg.color}12;border:1px solid ${cfg.color}30;">
          <i class="fas ${cfg.icon} text-xs" style="color:${cfg.color};"></i>
          <span class="text-xs font-bold" style="color:${cfg.color};">${cfg.label} Portal</span>
        </div>

        <h1 class="font-display text-3xl font-bold mb-1.5">${isLogin?'Welcome back':'Create account'}</h1>
        <p class="text-sm text-gray-500 mb-8">${isLogin?'Sign in to your Elite BOT portal':'Join us for an extraordinary experience'}</p>

        <!-- Error / success message -->
        <div id="authMsg" class="hidden mb-4 px-4 py-3 rounded-xl text-sm font-medium"></div>

        <!-- Form -->
        <form id="authForm" class="space-y-4" onsubmit="handleAuth(event)">
          ${!isLogin?`
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs font-semibold text-gray-500 block mb-1.5">First Name</label>
              <input name="firstName" type="text" placeholder="James" class="input-field" required>
            </div>
            <div>
              <label class="text-xs font-semibold text-gray-500 block mb-1.5">Last Name</label>
              <input name="lastName" type="text" placeholder="Richardson" class="input-field">
            </div>
          </div>`:''}

          <div>
            <label class="text-xs font-semibold text-gray-500 block mb-1.5">Email Address</label>
            <div class="relative">
              <input name="email" type="email" placeholder="your@email.com" class="input-field pl-10" required
                     value="${isLogin && role==='guest'?'guest@elite.com':isLogin && role==='staff'?'staff@elite.com':isLogin && role==='admin'?'admin@elite.com':''}">
              <i class="fas fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            </div>
          </div>

          <div>
            <label class="text-xs font-semibold text-gray-500 block mb-1.5">Password</label>
            <div class="relative">
              <input name="password" type="password" id="pwInput" placeholder="••••••••" class="input-field pl-10 pr-10" required
                     value="${isLogin?'guest123':''}">
              <i class="fas fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
              <button type="button" onclick="togglePw()" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <i class="fas fa-eye text-sm" id="eyeIcon"></i>
              </button>
            </div>
          </div>

          ${!isLogin?`
          <div>
            <label class="text-xs font-semibold text-gray-500 block mb-1.5">Confirm Password</label>
            <div class="relative">
              <input name="confirmPassword" type="password" placeholder="••••••••" class="input-field pl-10" required>
              <i class="fas fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            </div>
          </div>
          <div>
            <label class="text-xs font-semibold text-gray-500 block mb-1.5">Phone Number</label>
            <div class="relative">
              <input name="phone" type="tel" placeholder="+1 234 567 8900" class="input-field pl-10">
              <i class="fas fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            </div>
          </div>`:''}

          ${isLogin?`
          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" class="rounded"> <span class="text-sm text-gray-600">Remember me</span>
            </label>
            <a href="#" class="text-sm font-medium" style="color:#C9A96E;">Forgot password?</a>
          </div>`:''}

          <input type="hidden" name="role" value="${role}">

          <button type="submit" id="submitBtn" class="gold-btn w-full justify-center gap-2 mt-1">
            <i class="fas ${isLogin?'fa-sign-in-alt':'fa-user-plus'}"></i>
            ${isLogin?'Sign In to Elite BOT':'Create My Account'}
          </button>
        </form>

        <!-- Demo quick access -->
        <div class="mt-6 p-4 rounded-xl" style="background:rgba(201,169,110,.07);border:1px solid rgba(201,169,110,.18);">
          <p class="text-xs font-bold text-center mb-3 text-gray-600">⚡ Quick Demo Access</p>
          <div class="grid grid-cols-3 gap-2">
            ${([
              ['guest',  '/guest-dashboard?role=guest', 'fa-user',          '#C9A96E', 'Guest'],
              ['staff',  '/frontdesk?role=staff',       'fa-concierge-bell','#3B82F6', 'Staff'],
              ['admin',  '/admin?role=admin',           'fa-chart-line',    '#7C3AED', 'Admin'],
            ] as [string,string,string,string,string][]).map(([,href,ic,col,lb])=>`
            <a href="${href}"
               class="flex flex-col items-center py-2 rounded-lg transition-all hover:scale-105"
               style="background:${col}10;border:1px solid ${col}20;">
              <i class="fas ${ic} text-sm mb-1" style="color:${col};"></i>
              <span class="text-xs font-semibold" style="color:${col};">${lb}</span>
            </a>`).join('')}
          </div>
        </div>

        <p class="text-center text-sm text-gray-500 mt-5">
          ${isLogin?"Don't have an account?":"Already have an account?"}
          <a href="/${isLogin?'signup':'login'}?role=${role}" class="font-semibold ml-1" style="color:#C9A96E;">
            ${isLogin?'Sign Up':'Sign In'}
          </a>
        </p>
      </div>
    </div>
  </div>
  `

  const scripts = `
  <script>
    const ROLE_REDIRECTS = {
      guest: '/guest-dashboard?role=guest',
      staff: '/frontdesk?role=staff',
      admin: '/admin?role=admin',
    };

    function togglePw(){
      const i=document.getElementById('pwInput'), e=document.getElementById('eyeIcon');
      i.type=i.type==='password'?'text':'password';
      e.className='fas '+(i.type==='password'?'fa-eye':'fa-eye-slash')+' text-sm';
    }

    async function handleAuth(e){
      e.preventDefault();
      const btn  = document.getElementById('submitBtn');
      const form = document.getElementById('authForm');
      const msg  = document.getElementById('authMsg');
      const fd   = new FormData(form);
      const role = fd.get('role');
      const isLogin = ${isLogin};

      btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Please wait…';
      btn.disabled  = true;
      msg.className = 'hidden mb-4 px-4 py-3 rounded-xl text-sm font-medium';

      try {
        let res, data;
        if (isLogin) {
          res  = await axios.post('/api/auth/login', { email:fd.get('email'), password:fd.get('password') });
          data = res.data;
          if (!data.success) throw new Error(data.message);
          // Store token for API calls
          localStorage.setItem('elite_token', data.token);
          localStorage.setItem('elite_role',  data.role);
          localStorage.setItem('elite_user',  JSON.stringify(data.user));
          window.location.href = ROLE_REDIRECTS[data.role] || ROLE_REDIRECTS.guest;
        } else {
          const pw = fd.get('password'), cpw = fd.get('confirmPassword');
          if (pw !== cpw) throw new Error('Passwords do not match.');
          res  = await axios.post('/api/auth/register', {
            firstName: fd.get('firstName'), lastName: fd.get('lastName'),
            email: fd.get('email'), password: fd.get('password'), phone: fd.get('phone'),
          });
          data = res.data;
          if (!data.success) throw new Error(data.message);
          localStorage.setItem('elite_token', data.token);
          localStorage.setItem('elite_role',  data.role);
          localStorage.setItem('elite_user',  JSON.stringify(data.user));
          window.location.href = ROLE_REDIRECTS.guest;
        }
      } catch(err){
        const errMsg = err.response?.data?.message || err.message || 'Something went wrong. Please try again.';
        msg.textContent = errMsg;
        msg.className   = 'mb-4 px-4 py-3 rounded-xl text-sm font-medium';
        msg.style.background = 'rgba(239,68,68,.08)';
        msg.style.border     = '1px solid rgba(239,68,68,.25)';
        msg.style.color      = '#DC2626';
        btn.innerHTML = '<i class="fas ${isLogin?'fa-sign-in-alt':'fa-user-plus'} mr-2"></i> ${isLogin?'Sign In to Elite BOT':'Create My Account'}';
        btn.disabled  = false;
      }
    }
  </script>
  `

  return c.html(layout(isLogin ? 'Sign In' : 'Create Account', content, scripts))
}
