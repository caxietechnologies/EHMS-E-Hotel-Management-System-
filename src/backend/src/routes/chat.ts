import type { Context } from 'hono'
import { layout, sidebar, topBar, eliteFloatingChat, withRole, toastScript } from './layout'
import type { Role } from './layout'

const getRole = (c: Context): Role => {
  const r = c.req.query('role') as Role
  return r === 'admin' || r === 'staff' || r === 'guest' ? r : 'guest'
}

export const chatPage = (c: Context) => {
  const role = getRole(c)

  // Per-role context
  const roleConfig = {
    guest: {
      navLabel:    'Support Chat',
      title:       'Guest Support & Elite AI Chat',
      subtitle:    'Get help from our team or Elite AI',
      userName:    'James Richardson',
      userInitials:'JR',
      placeholder: 'Ask Elite anything about your stay...',
      stayInfo:    true,
    },
    staff: {
      navLabel:    'Guest Messages',
      title:       'Guest Communications',
      subtitle:    'Manage guest messages and support requests',
      userName:    'Front Desk',
      userInitials:'FD',
      placeholder: 'Type a message to the guest...',
      stayInfo:    false,
    },
    admin: {
      navLabel:    'Communications',
      title:       'Hotel Communications',
      subtitle:    'All guest and staff communications',
      userName:    'Alex Morgan',
      userInitials:'AM',
      placeholder: 'Type a message...',
      stayInfo:    false,
    },
  }
  const cfg = roleConfig[role]

  const content = `
  <div class="flex">
    ${sidebar(cfg.navLabel, role)}
    
    <div class="main-content w-full flex flex-col" style="height: 100vh;">
      ${topBar(cfg.title, cfg.subtitle, role)}
      
      <div class="flex flex-1 overflow-hidden" style="height: calc(100vh - 73px);">
        <!-- Conversations List -->
        <div class="w-72 border-r flex flex-col flex-shrink-0" style="border-color: rgba(201,169,110,0.15); background: white;">
          <div class="p-4 border-b" style="border-color: rgba(201,169,110,0.15);">
            <input type="text" placeholder="Search conversations..." class="input-field text-sm">
          </div>
          
          <div class="p-3 border-b flex gap-2" style="border-color: rgba(201,169,110,0.15);">
            <button class="tab-btn active text-xs flex-1" id="tab-elite" onclick="switchChat('elite')">Elite AI</button>
            <button class="tab-btn text-xs flex-1" id="tab-staff" onclick="switchChat('staff')">
              ${role === 'guest' ? 'Staff' : 'Guests'}
            </button>
          </div>
          
          <div class="overflow-y-auto flex-1" id="conversationList">
            <!-- Elite AI -->
            <div class="p-3 cursor-pointer transition-all conversation-item active-conv" 
                 onclick="openConversation('elite')" id="conv-elite"
                 style="background: rgba(201,169,110,0.08);">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                    <i class="fas fa-robot text-white text-sm"></i>
                  </div>
                  <div class="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white animate-pulse"></div>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <p class="font-semibold text-sm">Elite AI Concierge</p>
                    <span class="text-xs text-gray-400">Now</span>
                  </div>
                  <p class="text-xs text-gray-500 truncate">Always here to help...</p>
                </div>
              </div>
            </div>
            
            <!-- Conversations list (context-aware) -->
            ${role === 'guest' ? `
            ${[
              { id: 'front-desk',   name: 'Front Desk',     icon: 'fa-concierge-bell', msg: 'Your room is ready!',            time: '5 min',  unread: 2, online: true  },
              { id: 'concierge',    name: 'Concierge Team', icon: 'fa-bell',            msg: 'Restaurant reserved for 8PM',    time: '1 hr',   unread: 0, online: true  },
              { id: 'room-service', name: 'Room Service',   icon: 'fa-utensils',        msg: 'Order delivered to Room 201',    time: '2 hr',   unread: 0, online: false },
              { id: 'housekeeping', name: 'Housekeeping',   icon: 'fa-broom',           msg: 'Room cleaned & ready',           time: '3 hr',   unread: 0, online: false },
            ].map(c => `
              <div class="p-3 cursor-pointer transition-all hover:bg-gray-50 conversation-item" 
                   onclick="openConversation('${c.id}')" id="conv-${c.id}">
                <div class="flex items-center gap-3">
                  <div class="relative">
                    <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style="background: rgba(201,169,110,0.1);">
                      <i class="fas ${c.icon} text-sm" style="color: #C9A96E;"></i>
                    </div>
                    ${c.online ? '<div class="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white"></div>' : ''}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between">
                      <p class="font-semibold text-sm">${c.name}</p>
                      <div class="flex items-center gap-1">
                        <span class="text-xs text-gray-400">${c.time}</span>
                        ${c.unread > 0 ? `<span class="w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">${c.unread}</span>` : ''}
                      </div>
                    </div>
                    <p class="text-xs text-gray-500 truncate">${c.msg}</p>
                  </div>
                </div>
              </div>
            `).join('')}` : `
            ${[
              { id: 'james',    name: 'James Richardson', room: '201', msg: 'Dinner for 2 — Steak & Wine', time: '5 min',  unread: 1, online: true  },
              { id: 'sofia',    name: 'Sofia Martinez',   room: '301', msg: 'Extra towels needed',          time: '20 min', unread: 0, online: true  },
              { id: 'emma',     name: 'Emma Thompson',    room: '401', msg: 'Restaurant reservation 8PM',   time: '1 hr',   unread: 0, online: false },
              { id: 'william',  name: 'William Chen',     room: '101', msg: 'AC issue in my room',          time: '2 hr',   unread: 2, online: false },
            ].map(c => `
              <div class="p-3 cursor-pointer transition-all hover:bg-gray-50 conversation-item" 
                   onclick="openConversation('${c.id}')" id="conv-${c.id}">
                <div class="flex items-center gap-3">
                  <div class="relative">
                    <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      ${c.name.split(' ').map((n: string)=>n[0]).join('')}
                    </div>
                    ${c.online ? '<div class="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white"></div>' : ''}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between">
                      <p class="font-semibold text-sm">${c.name}</p>
                      <div class="flex items-center gap-1">
                        <span class="text-xs text-gray-400">${c.time}</span>
                        ${c.unread > 0 ? `<span class="w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">${c.unread}</span>` : ''}
                      </div>
                    </div>
                    <p class="text-xs text-gray-500 truncate">Room ${c.room} · ${c.msg}</p>
                  </div>
                </div>
              </div>
            `).join('')}`}
          </div>
        </div>
        
        <!-- Main Chat Area -->
        <div class="flex-1 flex flex-col" style="background: var(--cream);">
          <!-- Chat Header -->
          <div class="p-4 bg-white border-b flex items-center gap-3" style="border-color: rgba(201,169,110,0.15);">
            <div class="relative">
              <div class="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                <i class="fas fa-robot text-white text-sm" id="chatAvatar"></i>
              </div>
              <div class="w-3 h-3 bg-green-400 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white animate-pulse"></div>
            </div>
            <div>
              <p class="font-semibold" id="chatName">Elite AI Concierge</p>
              <div class="flex items-center gap-1">
                <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                <p class="text-xs text-gray-500">Online · Responds instantly</p>
              </div>
            </div>
            <div class="ml-auto flex gap-3">
              <button class="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50 transition-all" style="border-color: #E5E7EB;">
                <i class="fas fa-phone text-xs text-gray-400"></i>
              </button>
              <button class="w-8 h-8 rounded-lg border flex items-center justify-center hover:bg-gray-50 transition-all" style="border-color: #E5E7EB;">
                <i class="fas fa-ellipsis-v text-xs text-gray-400"></i>
              </button>
            </div>
          </div>
          
          <!-- Messages Area -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4" id="messagesArea">
            <div class="text-center">
              <span class="text-xs text-gray-400 px-3 py-1 rounded-full" style="background: rgba(0,0,0,0.06);">Today, March 12, 2026</span>
            </div>
            
            <div class="flex gap-3 animate-fade-in" id="welcomeMsg">
              <div class="w-9 h-9 rounded-full gold-gradient flex-shrink-0 flex items-center justify-center">
                <i class="fas fa-robot text-white text-xs"></i>
              </div>
              <div>
                <div class="chat-bubble-bot">
                  <p class="font-semibold mb-1 text-yellow-300">Elite AI Concierge ✨</p>
                  ${role === 'guest'
                    ? 'Welcome, James! I\'m Elite, your personal AI hotel concierge. I\'m here 24/7 to assist you with anything you need during your stay at Elite Hotel. 🌟<br><br>How can I make your stay extraordinary today?'
                    : role === 'staff'
                    ? 'Hello, Front Desk. I\'m Elite AI. I can assist you with guest queries, room information, and service coordination. How can I help?'
                    : 'Hello, Alex. I\'m Elite AI. I can provide hotel analytics, guest insights, and operational support. How can I assist you today?'
                  }
                </div>
                <p class="text-xs text-gray-400 mt-1 ml-1">Elite · Just now</p>
              </div>
            </div>
            
            <!-- Quick suggestion chips (guest only) -->
            ${role === 'guest' ? `
            <div class="flex flex-wrap gap-2 ml-12" id="quickSuggestions">
              ${[
                "🍽 Order room service",
                "🧹 Request housekeeping",
                "🏊 Pool hours",
                "🍸 Bar & restaurant info",
                "✈ Airport transfer",
                "💆 Spa booking",
                "🔑 Late check-out",
                "📶 WiFi password",
              ].map(s => `
                <button onclick="sendQuick('${s.replace(/['"]/g,'').split(' ').slice(1).join(' ')}')"
                        class="text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-all hover:scale-105"
                        style="background: white; border-color: rgba(201,169,110,0.3); color: #A0783A;">
                  ${s}
                </button>
              `).join('')}
            </div>` : ''}
          </div>
          
          <!-- Typing Indicator -->
          <div id="typingIndicator" class="px-6 pb-2" style="display:none;">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-full gold-gradient flex items-center justify-center">
                <i class="fas fa-robot text-white text-xs"></i>
              </div>
              <div class="chat-bubble-bot py-3 px-4" style="width: fit-content;">
                <div class="flex gap-1 items-center">
                  <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms;"></div>
                  <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms;"></div>
                  <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms;"></div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Message Input -->
          <div class="p-4 bg-white border-t" style="border-color: rgba(201,169,110,0.15);">
            <div class="flex items-end gap-3">
              <div class="flex-1">
                <textarea id="messageInput" 
                          placeholder="${cfg.placeholder}" 
                          class="input-field text-sm" 
                          rows="1"
                          style="resize: none; min-height: 44px;"
                          onkeydown="if(event.key==='Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }"></textarea>
              </div>
              <button onclick="sendMessage()" 
                      class="gold-btn px-4 py-3 flex items-center justify-center" 
                      id="sendBtn">
                <i class="fas fa-paper-plane"></i>
              </button>
            </div>
            <p class="text-xs text-gray-400 mt-2 text-center">Elite AI · Powered by Smart Hotel Intelligence · Available 24/7</p>
          </div>
        </div>
        
        <!-- Chat Info Panel (right sidebar) -->
        <div class="w-64 border-l flex-col hidden lg:flex" style="border-color: rgba(201,169,110,0.15); background: white;">
          <div class="p-5 border-b text-center" style="border-color: rgba(201,169,110,0.15);">
            <div class="w-16 h-16 rounded-full gold-gradient flex items-center justify-center mx-auto mb-3">
              <i class="fas fa-robot text-white text-xl"></i>
            </div>
            <p class="font-display font-bold">Elite AI</p>
            <p class="text-xs text-gray-500 mt-1">Your Personal Concierge</p>
            <div class="flex items-center justify-center gap-1 mt-2">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span class="text-xs text-green-600 font-medium">Online 24/7</span>
            </div>
          </div>
          
          <div class="p-5 flex-1 overflow-y-auto">
            <p class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Quick Topics</p>
            <div class="space-y-2">
              ${role === 'guest' ? `
              ${[
                { icon: '🛏', label: 'Room Information',  action: 'Tell me about my room' },
                { icon: '🍽', label: 'Room Service Menu', action: 'Show me the room service menu' },
                { icon: '🏊', label: 'Hotel Amenities',   action: 'What amenities do you have' },
                { icon: '💆', label: 'Spa & Wellness',    action: 'Tell me about the spa' },
                { icon: '🍸', label: 'Dining Options',    action: 'What restaurants are available' },
                { icon: '✈',  label: 'Transportation',   action: 'I need airport transfer' },
                { icon: '💰', label: 'Billing & Payment', action: 'Tell me about payment options' },
                { icon: '📋', label: 'Check-out Info',    action: 'What time is check-out' },
              ].map(t => `
                <button onclick="sendQuick('${t.action}')" 
                        class="w-full text-left p-2 rounded-xl text-sm hover:bg-gray-50 transition-all flex items-center gap-2">
                  <span>${t.icon}</span>
                  <span class="text-xs">${t.label}</span>
                </button>
              `).join('')}` : `
              ${[
                { icon: '🛏', label: 'Room availability',  action: 'Show available rooms' },
                { icon: '📋', label: 'Today bookings',     action: 'What are today bookings' },
                { icon: '🔑', label: 'Check-in policy',    action: 'check in' },
                { icon: '🏊', label: 'Hotel amenities',    action: 'amenities' },
                { icon: '⭐', label: 'Guest satisfaction', action: 'guest satisfaction' },
                { icon: '💰', label: 'Revenue info',       action: 'revenue' },
              ].map(t => `
                <button onclick="sendQuick('${t.action}')" 
                        class="w-full text-left p-2 rounded-xl text-sm hover:bg-gray-50 transition-all flex items-center gap-2">
                  <span>${t.icon}</span>
                  <span class="text-xs">${t.label}</span>
                </button>
              `).join('')}`}
            </div>
            
            ${role === 'guest' ? `
            <div class="mt-5 pt-5 border-t" style="border-color: rgba(201,169,110,0.15);">
              <p class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Your Stay</p>
              <div class="space-y-2 text-xs">
                <div class="flex justify-between">
                  <span class="text-gray-500">Room</span>
                  <span class="font-semibold">201 Deluxe</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Check-in</span>
                  <span class="font-semibold">Mar 10</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Check-out</span>
                  <span class="font-semibold">Mar 14</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Nights Left</span>
                  <span class="font-semibold" style="color: #C9A96E;">2 nights</span>
                </div>
              </div>
            </div>` : `
            <div class="mt-5 pt-5 border-t" style="border-color: rgba(201,169,110,0.15);">
              <p class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Quick Links</p>
              <div class="space-y-2">
                <a href="${withRole('/frontdesk', role)}" class="flex items-center gap-2 text-xs p-2 rounded-xl hover:bg-gray-50 transition-all" style="color:#3B82F6;">
                  <i class="fas fa-concierge-bell w-4"></i> Front Desk
                </a>
                <a href="${withRole('/rooms', role)}" class="flex items-center gap-2 text-xs p-2 rounded-xl hover:bg-gray-50 transition-all" style="color:#C9A96E;">
                  <i class="fas fa-bed w-4"></i> Room Management
                </a>
                <a href="${withRole('/booking', role)}" class="flex items-center gap-2 text-xs p-2 rounded-xl hover:bg-gray-50 transition-all" style="color:#10B981;">
                  <i class="fas fa-calendar w-4"></i> Reservations
                </a>
              </div>
            </div>`}
          </div>
        </div>
      </div>
    </div>
  </div>
  ${toastScript()}
  `
  
  const scripts = `
  <script>
    const ROLE = '${role}';
    const USER_NAME = '${cfg.userName}';
    const USER_INITIALS = '${cfg.userInitials}';
    let currentConv = 'elite';
    let isTyping = false;
    
    function switchChat(type) {
      document.getElementById('tab-elite').classList.toggle('active', type === 'elite');
      document.getElementById('tab-staff').classList.toggle('active', type === 'staff');
    }
    
    function openConversation(id) {
      document.querySelectorAll('.conversation-item').forEach(el => {
        el.style.background = '';
      });
      const el = document.getElementById('conv-' + id);
      if (el) el.style.background = 'rgba(201,169,110,0.08)';
      currentConv = id;
    }
    
    async function sendMessage() {
      const input = document.getElementById('messageInput');
      const msg = input.value.trim();
      if (!msg || isTyping) return;
      input.value = '';
      
      appendMessage(msg, 'user', USER_NAME, USER_INITIALS);
      
      if (currentConv === 'elite') {
        isTyping = true;
        document.getElementById('typingIndicator').style.display = 'block';
        scrollToBottom();
        
        try {
          const res = await axios.post('/api/chat', { message: msg });
          setTimeout(() => {
            document.getElementById('typingIndicator').style.display = 'none';
            appendMessage(res.data.response, 'bot', 'Elite AI', 'AI');
            isTyping = false;
          }, 1000 + Math.random() * 500);
        } catch(e) {
          setTimeout(() => {
            document.getElementById('typingIndicator').style.display = 'none';
            appendMessage('I apologize for the inconvenience. Please try again or contact our front desk directly.', 'bot', 'Elite AI', 'AI');
            isTyping = false;
          }, 800);
        }
      } else {
        setTimeout(() => {
          const reply = ROLE === 'guest'
            ? 'Thank you for your message. A staff member will respond shortly. ✓'
            : 'Message sent to guest. They will be notified shortly. ✓';
          appendMessage(reply, 'bot', ROLE === 'guest' ? 'Hotel Staff' : 'System', 'HS');
        }, 1500);
      }
    }
    
    function sendQuick(msg) {
      document.getElementById('messageInput').value = msg;
      sendMessage();
    }
    
    function appendMessage(text, type, sender, initials) {
      const container = document.getElementById('messagesArea');
      const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      
      const formatted = text.replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>').replace(/\\n/g, '<br>');
      
      const div = document.createElement('div');
      div.className = 'flex gap-3 animate-fade-in ' + (type === 'user' ? 'justify-end' : '');
      
      if (type === 'bot') {
        div.innerHTML = \`
          <div class="w-9 h-9 rounded-full gold-gradient flex-shrink-0 flex items-center justify-center">
            <i class="fas fa-robot text-white" style="font-size:11px;"></i>
          </div>
          <div>
            <div class="chat-bubble-bot">\${formatted}</div>
            <p class="text-xs text-gray-400 mt-1 ml-1">\${sender} · \${time}</p>
          </div>
        \`;
      } else {
        div.innerHTML = \`
          <div>
            <div class="chat-bubble-user">\${formatted}</div>
            <p class="text-xs text-gray-400 mt-1 mr-1 text-right">\${time}</p>
          </div>
          <div class="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-bold" style="background: linear-gradient(135deg, #C9A96E, #A0783A);">\${USER_INITIALS}</div>
        \`;
      }
      
      container.appendChild(div);
      scrollToBottom();
    }
    
    function scrollToBottom() {
      const container = document.getElementById('messagesArea');
      setTimeout(() => container.scrollTop = container.scrollHeight, 100);
    }
  </script>
  `
  
  return c.html(layout('Support Chat', content, scripts))
}
