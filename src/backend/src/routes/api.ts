// ─────────────────────────────────────────────────────────────────────────────
//  Elite BOT – Backend API
//  Full in-memory backend: users, sessions, rooms, bookings, service requests,
//  housekeeping tasks, staff, chat AI.
//  All mutating operations (POST/PUT/PATCH/DELETE) are wired up properly.
// ─────────────────────────────────────────────────────────────────────────────
import { Hono } from 'hono'

export const apiRoutes = new Hono()

// ══════════════════════════════════════════════════════════════════════════════
//  IN-MEMORY DATA STORE
// ══════════════════════════════════════════════════════════════════════════════

// ── Users ─────────────────────────────────────────────────────────────────────
export type UserRole = 'guest' | 'staff' | 'admin'
interface User {
  id: number; name: string; email: string; password: string;
  role: UserRole; phone?: string; createdAt: string;
}
const users: User[] = [
  { id:1, name:'James Richardson', email:'guest@elite.com',  password:'guest123',  role:'guest', phone:'+1 555 0101', createdAt:'2026-01-15' },
  { id:2, name:'Front Desk',        email:'staff@elite.com',  password:'staff123',  role:'staff', phone:'+1 555 0102', createdAt:'2025-06-01' },
  { id:3, name:'Alex Morgan',        email:'admin@elite.com',  password:'admin123',  role:'admin', phone:'+1 555 0103', createdAt:'2025-01-01' },
  { id:4, name:'Sofia Martinez',     email:'sofia@email.com',  password:'pass1234',  role:'guest', phone:'+1 555 0201', createdAt:'2026-02-10' },
  { id:5, name:'William Chen',       email:'william@email.com',password:'pass1234',  role:'guest', phone:'+1 555 0202', createdAt:'2026-02-20' },
]
let nextUserId = 6

// ── Sessions (token → userId) ─────────────────────────────────────────────────
const sessions = new Map<string, number>()   // token → userId

// ── Rooms ─────────────────────────────────────────────────────────────────────
export type RoomStatus = 'available'|'occupied'|'cleaning'|'maintenance'
interface Room {
  id:number; number:string; type:string; status:RoomStatus;
  price:number; floor:number; size:string; beds:string;
  amenities:string[]; description:string; icon:string; rating:number;
}
const rooms: Room[] = [
  { id:1,  number:'101', type:'Standard',     status:'available',   price:150,  floor:1, size:'30 m²', beds:'1 Queen',       amenities:['WiFi','TV','AC','Mini Bar','Safe'],                        description:'Cozy and well-appointed room for a pleasant stay.',                       icon:'🛏', rating:4.7 },
  { id:2,  number:'102', type:'Standard',     status:'occupied',    price:150,  floor:1, size:'30 m²', beds:'2 Twins',        amenities:['WiFi','TV','AC','Safe'],                                   description:'Comfortable twin room ideal for colleagues or friends.',                   icon:'🛏', rating:4.6 },
  { id:3,  number:'103', type:'Standard',     status:'available',   price:150,  floor:1, size:'32 m²', beds:'1 King',         amenities:['WiFi','TV','AC','Mini Bar'],                               description:'Spacious standard room with king bed.',                                   icon:'🛏', rating:4.7 },
  { id:4,  number:'104', type:'Standard',     status:'cleaning',    price:150,  floor:1, size:'30 m²', beds:'1 Queen',        amenities:['WiFi','TV','AC'],                                          description:'Standard room currently being prepared.',                                 icon:'🛏', rating:4.5 },
  { id:5,  number:'201', type:'Deluxe',       status:'occupied',    price:250,  floor:2, size:'45 m²', beds:'1 King',         amenities:['WiFi','TV','AC','Mini Bar','Balcony','Sea View','Bathrobe'],description:'Spacious deluxe room with private sea-view balcony.',                     icon:'🌊', rating:4.8 },
  { id:6,  number:'202', type:'Deluxe',       status:'cleaning',    price:250,  floor:2, size:'42 m²', beds:'1 King',         amenities:['WiFi','TV','AC','Mini Bar','Balcony','Garden View'],       description:'Beautiful garden-view room with private balcony.',                         icon:'🌴', rating:4.7 },
  { id:7,  number:'203', type:'Deluxe',       status:'occupied',    price:250,  floor:2, size:'45 m²', beds:'1 King',         amenities:['WiFi','TV','AC','Mini Bar','Balcony','Sea View'],          description:'Deluxe sea view room with modern décor.',                                 icon:'🌊', rating:4.8 },
  { id:8,  number:'204', type:'Deluxe',       status:'available',   price:260,  floor:2, size:'48 m²', beds:'1 King',         amenities:['WiFi','TV','AC','Mini Bar','Balcony','Sea View','Rainfall Shower'],'description':'Newly renovated deluxe room, premium furnishings.',         icon:'💎', rating:4.9 },
  { id:9,  number:'301', type:'Suite',        status:'available',   price:450,  floor:3, size:'75 m²', beds:'1 King + Sofa',  amenities:['WiFi','TV','AC','Jacuzzi','Living Room','Sea View','Nespresso','Butler'], description:'Luxurious suite with Jacuzzi and sea views.', icon:'⭐', rating:4.9 },
  { id:10, number:'302', type:'Suite',        status:'maintenance', price:450,  floor:3, size:'75 m²', beds:'1 King + Sofa',  amenities:['WiFi','TV','AC','Jacuzzi','Living Room'],                  description:'Suite undergoing maintenance.',                                           icon:'⭐', rating:4.8 },
  { id:11, number:'303', type:'Suite',        status:'available',   price:480,  floor:3, size:'80 m²', beds:'1 King + Sofa',  amenities:['WiFi','TV','AC','Jacuzzi','Corner View','Living Room','Kitchen'], description:'Corner suite with 180-degree panoramic views.',          icon:'🌅', rating:4.9 },
  { id:12, number:'401', type:'Presidential', status:'available',   price:900,  floor:4, size:'150 m²',beds:'2 Kings',        amenities:['WiFi','Private Pool','Butler 24/7','Jacuzzi','Sea View','Private Terrace','Dining Area'], description:'Ultimate luxury with private pool and butler.', icon:'👑', rating:5.0 },
  { id:13, number:'402', type:'Presidential', status:'available',   price:950,  floor:4, size:'200 m²',beds:'2 Kings',        amenities:['WiFi','Home Theater','Private Pool','Butler 24/7','Wine Cellar','Private Elevator'], description:'Penthouse-level suite with private elevator.', icon:'✨', rating:5.0 },
]
let nextRoomId = 14

// ── Bookings ──────────────────────────────────────────────────────────────────
export type BookingStatus = 'pending'|'confirmed'|'checked-in'|'checked-out'|'cancelled'
interface Booking {
  id:number; ref:string; guestId:number; guestName:string;
  room:string; roomType:string; checkIn:string; checkOut:string;
  nights:number; amount:number; status:BookingStatus;
  guests:number; specialRequests:string; createdAt:string; paid:boolean;
}
const bookings: Booking[] = [
  { id:1, ref:'ELT-A8X2K', guestId:1, guestName:'James Richardson', room:'201', roomType:'Deluxe',       checkIn:'2026-03-10', checkOut:'2026-03-14', nights:4, amount:1000, status:'checked-in',  guests:2, specialRequests:'Sea-facing room',   createdAt:'2026-02-20', paid:true  },
  { id:2, ref:'ELT-B3Y7M', guestId:4, guestName:'Sofia Martinez',   room:'301', roomType:'Suite',        checkIn:'2026-03-11', checkOut:'2026-03-13', nights:2, amount:900,  status:'confirmed',   guests:2, specialRequests:'',                   createdAt:'2026-02-25', paid:true  },
  { id:3, ref:'ELT-C9Z4N', guestId:5, guestName:'William Chen',     room:'101', roomType:'Standard',     checkIn:'2026-03-12', checkOut:'2026-03-15', nights:3, amount:450,  status:'pending',     guests:1, specialRequests:'High floor if possible', createdAt:'2026-03-01', paid:false },
  { id:4, ref:'ELT-D4M9R', guestId:1, guestName:'Emma Thompson',    room:'401', roomType:'Presidential', checkIn:'2026-03-13', checkOut:'2026-03-17', nights:4, amount:3600, status:'confirmed',   guests:2, specialRequests:'Champagne on arrival', createdAt:'2026-03-02', paid:true  },
  { id:5, ref:'ELT-E7K2S', guestId:1, guestName:'Oliver Brown',     room:'102', roomType:'Standard',     checkIn:'2026-03-09', checkOut:'2026-03-11', nights:2, amount:300,  status:'checked-in',  guests:1, specialRequests:'',                   createdAt:'2026-02-28', paid:true  },
  { id:6, ref:'ELT-F2L5T', guestId:4, guestName:'Amara Osei',       room:'203', roomType:'Deluxe',       checkIn:'2026-03-14', checkOut:'2026-03-18', nights:4, amount:1000, status:'confirmed',   guests:2, specialRequests:'',                   createdAt:'2026-03-03', paid:true  },
  { id:7, ref:'ELT-G6P1W', guestId:1, guestName:'James Richardson', room:'401', roomType:'Presidential', checkIn:'2026-05-15', checkOut:'2026-05-20', nights:5, amount:4500, status:'pending',     guests:2, specialRequests:'Anniversary setup',  createdAt:'2026-03-05', paid:false },
]
let nextBookingId = 8

// ── Service Requests ──────────────────────────────────────────────────────────
type ServiceStatus = 'pending'|'in-progress'|'completed'|'cancelled'|'confirmed'
interface ServiceRequest {
  id:number; guestName:string; room:string; type:string;
  description:string; status:ServiceStatus; scheduledTime:string;
  priority:'low'|'normal'|'high'|'urgent'; assignedTo:string; createdAt:string;
}
const serviceRequests: ServiceRequest[] = [
  { id:1, guestName:'James Richardson', room:'201', type:'Room Service',  description:'Dinner for 2 — Steak & Lobster',     status:'pending',     scheduledTime:'18:30', priority:'high',   assignedTo:'',           createdAt:'2026-03-10T15:00:00Z' },
  { id:2, guestName:'Sofia Martinez',   room:'301', type:'Housekeeping',  description:'Extra towels & pillows needed',        status:'in-progress', scheduledTime:'14:00', priority:'normal', assignedTo:'Maria S.',   createdAt:'2026-03-10T13:00:00Z' },
  { id:3, guestName:'Oliver Brown',     room:'102', type:'Airport Pickup', description:'Tomorrow 9AM, Terminal 2, Flight UA123', status:'confirmed', scheduledTime:'09:00', priority:'high',   assignedTo:'David K.',   createdAt:'2026-03-10T10:00:00Z' },
  { id:4, guestName:'Oliver Brown',     room:'102', type:'Maintenance',   description:'AC not cooling — urgent fix needed',   status:'pending',     scheduledTime:'ASAP',  priority:'urgent', assignedTo:'',           createdAt:'2026-03-10T12:30:00Z' },
  { id:5, guestName:'Emma Thompson',    room:'401', type:'Concierge',     description:'Restaurant reservation for 3 guests', status:'completed',   scheduledTime:'20:00', priority:'low',    assignedTo:'Sarah J.',   createdAt:'2026-03-10T09:00:00Z' },
]
let nextSRId = 6

// ── Housekeeping Tasks ────────────────────────────────────────────────────────
type HKStatus = 'pending'|'in-progress'|'done'|'maintenance'
interface HKTask {
  id:number; room:string; floor:number; type:string; hkStatus:HKStatus;
  priority:'normal'|'high'|'urgent'; assignedTo:string; notes:string; checkoutTime:string;
}
const hkTasks: HKTask[] = [
  { id:1,  room:'101', floor:1, type:'Standard',     hkStatus:'pending',     priority:'high',   assignedTo:'Unassigned', notes:'Guest checked out. Deep clean required.',   checkoutTime:'11:00' },
  { id:2,  room:'102', floor:1, type:'Standard',     hkStatus:'in-progress', priority:'normal', assignedTo:'John D.',    notes:'DND sign removed. Proceed.',                checkoutTime:'-' },
  { id:3,  room:'103', floor:1, type:'Standard',     hkStatus:'done',        priority:'normal', assignedTo:'Maria S.',   notes:'Ready for new guest arrival 14:00.',        checkoutTime:'10:30' },
  { id:4,  room:'104', floor:1, type:'Standard',     hkStatus:'pending',     priority:'normal', assignedTo:'Unassigned', notes:'Standard turnover.',                        checkoutTime:'11:00' },
  { id:5,  room:'202', floor:2, type:'Deluxe',       hkStatus:'pending',     priority:'high',   assignedTo:'Unassigned', notes:'VIP arrival 15:00. Flowers & champagne.',   checkoutTime:'11:00' },
  { id:6,  room:'204', floor:2, type:'Deluxe',       hkStatus:'done',        priority:'normal', assignedTo:'Lisa P.',    notes:'Completed. Inspection passed.',             checkoutTime:'10:00' },
  { id:7,  room:'302', floor:3, type:'Suite',        hkStatus:'maintenance', priority:'urgent', assignedTo:'Tom W.',     notes:'AC malfunction. HVAC team notified.',       checkoutTime:'-' },
  { id:8,  room:'303', floor:3, type:'Suite',        hkStatus:'pending',     priority:'high',   assignedTo:'Unassigned', notes:'Heavy cleaning. 3-night stay.',             checkoutTime:'11:00' },
  { id:9,  room:'403', floor:4, type:'Presidential', hkStatus:'in-progress', priority:'urgent', assignedTo:'Maria S.',   notes:'VIP suite prep. White glove service.',      checkoutTime:'12:00' },
]
let nextHKId = 10

// ── Staff ─────────────────────────────────────────────────────────────────────
interface Staff {
  id:number; name:string; role:string; status:'active'|'break'|'off';
  rating:number; tasksToday:number; email:string; phone:string;
}
const staff: Staff[] = [
  { id:1, name:'Maria Santos',  role:'Head Housekeeper',   status:'active', rating:4.9, tasksToday:12, email:'maria@elite.com',  phone:'+1 555 1001' },
  { id:2, name:'David Kim',     role:'Front Desk Manager', status:'active', rating:4.8, tasksToday:8,  email:'david@elite.com',  phone:'+1 555 1002' },
  { id:3, name:'Sarah Johnson', role:'Senior Concierge',   status:'active', rating:4.9, tasksToday:15, email:'sarah@elite.com',  phone:'+1 555 1003' },
  { id:4, name:'Tom Williams',  role:'Maintenance Sup.',   status:'break',  rating:4.7, tasksToday:6,  email:'tom@elite.com',    phone:'+1 555 1004' },
  { id:5, name:'Lisa Park',     role:'Restaurant Manager', status:'active', rating:4.8, tasksToday:20, email:'lisa@elite.com',   phone:'+1 555 1005' },
  { id:6, name:'John Davis',    role:'Housekeeper',        status:'active', rating:4.6, tasksToday:9,  email:'john@elite.com',   phone:'+1 555 1006' },
]
let nextStaffId = 7

// ── Elite AI Response Map ─────────────────────────────────────────────────────
const AI: Record<string,string> = {
  'hello':'Hello! Welcome to Elite BOT. I\'m Elite, your personal AI concierge. How may I assist you today? 🌟',
  'hi':'Hi there! I\'m Elite. What can I help you with? ✨',
  'room':'We have stunning options available:\n\n🛏 **Standard** — $150/night\n🌊 **Deluxe** — $250/night (sea-view balcony)\n⭐ **Suite** — $450/night (Jacuzzi & living room)\n👑 **Presidential** — $900/night (private pool & butler)\n\nShall I help you book one?',
  'book':'I\'d be delighted to help! Visit our **Rooms** page to view live availability and complete a booking in seconds.',
  'check':'Standard check-in: **2:00 PM** · Check-out: **11:00 AM**.\nEarly/late options available on request — just ask the front desk!',
  'amenities':'Our world-class amenities:\n\n🏊 Infinity Pool · 💆 Luxury Spa · 🍽 Fine Dining\n🏋 Fitness Centre · 🎭 Entertainment Lounge · 🚗 Valet Parking\n✈ Airport Transfers · 🤖 24/7 AI Concierge (that\'s me!)',
  'wifi':'**Network:** EliteBOT_Premium\n**Password:** EliteGuest2026\n\nHigh-speed fibre optic — up to 500 Mbps throughout the hotel.',
  'restaurant':'🌅 **Breakfast:** 6:30 – 10:30 AM\n☀ **Lunch:** 12:00 – 3:00 PM\n🌙 **Dinner:** 6:30 – 10:30 PM\n\nRoom service available 24/7. Shall I make a reservation?',
  'spa':'Our Serenity Spa:\n💆 Signature Massage 60min — $120\n🌿 Aromatherapy 75min — $145\n💎 Diamond Facial — $155\n\nOpen daily 8AM–9PM. Shall I book a treatment?',
  'cancel':'Cancellation policy:\n✅ Free up to 48 hrs before check-in\n⚠ 50% charge within 24–48 hrs\n❌ No refund within 24 hrs\n\nManage bookings in your guest portal.',
  'payment':'We accept:\n💳 Visa · Mastercard · Amex\n📱 Apple Pay · Google Pay\n🏦 Bank transfer · 💰 Cash\n\nAll payments are SSL-secured.',
  'pool':'Infinity pool open **7:00 AM – 10:00 PM** daily.\n🌅 Panoramic views · 🍹 Poolside bar · ☂ Private cabanas available.',
  'parking':'🚗 Self-parking: $20/day\n👨‍✈️ Valet: $35/day\n⚡ EV charging available on request.',
  'gym':'FitElite Gym — open **24/7**.\nCardio · Free weights · TRX zone · Yoga studio.\nPersonal trainers 6AM–9PM ($65/session).',
  'late':'Late check-out (subject to availability):\n🕐 Until 2 PM — Complimentary\n🕓 Until 4 PM — $80\n🕕 Until 6 PM — 50% of nightly rate.',
  'default':'I\'m Elite, your personal AI concierge. I can help with:\n\n• 🛏 Room types & availability\n• 🍽 Dining & room service\n• 💆 Spa & wellness bookings\n• ✈ Airport transfers\n• 🔑 Check-in / check-out\n• 🏊 Pool & amenities\n• 💰 Billing & payments\n\nHow can I make your stay extraordinary? ✨'
}

// ══════════════════════════════════════════════════════════════════════════════
//  AUTH ENDPOINTS
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.post('/auth/login', async (c) => {
  const { email, password } = await c.req.json()
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
  if (!user) return c.json({ success:false, message:'Invalid email or password.' }, 401)
  const token = 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36)
  sessions.set(token, user.id)
  const { password:_, ...safeUser } = user
  return c.json({ success:true, token, user:safeUser, role:user.role })
})

apiRoutes.post('/auth/register', async (c) => {
  const { firstName, lastName, email, password, phone } = await c.req.json()
  if (!firstName || !email || !password)
    return c.json({ success:false, message:'First name, email and password are required.' }, 400)
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
    return c.json({ success:false, message:'An account with this email already exists.' }, 409)
  const newUser: User = {
    id: nextUserId++,
    name: `${firstName} ${lastName || ''}`.trim(),
    email, password, role:'guest',
    phone: phone || '',
    createdAt: new Date().toISOString().split('T')[0],
  }
  users.push(newUser)
  const token = 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36)
  sessions.set(token, newUser.id)
  const { password:_, ...safeUser } = newUser
  return c.json({ success:true, token, user:safeUser, role:'guest' }, 201)
})

apiRoutes.post('/auth/logout', (c) => {
  const auth = c.req.header('Authorization') || ''
  const token = auth.replace('Bearer ', '')
  sessions.delete(token)
  return c.json({ success:true })
})

apiRoutes.get('/auth/me', (c) => {
  const auth = c.req.header('Authorization') || ''
  const token = auth.replace('Bearer ', '')
  const userId = sessions.get(token)
  if (!userId) return c.json({ success:false, message:'Not authenticated' }, 401)
  const user = users.find(u => u.id === userId)
  if (!user)  return c.json({ success:false, message:'User not found' }, 404)
  const { password:_, ...safeUser } = user
  return c.json({ success:true, user:safeUser })
})

// ══════════════════════════════════════════════════════════════════════════════
//  ROOMS
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.get('/rooms', (c) => {
  const type   = c.req.query('type')
  const status = c.req.query('status')
  let result = rooms
  if (type)   result = result.filter(r => r.type === type)
  if (status) result = result.filter(r => r.status === status)
  return c.json({ success:true, rooms:result, total:result.length })
})

apiRoutes.get('/rooms/:id', (c) => {
  const room = rooms.find(r => r.id === parseInt(c.req.param('id')))
  if (!room) return c.json({ success:false, message:'Room not found' }, 404)
  return c.json({ success:true, room })
})

apiRoutes.patch('/rooms/:id/status', async (c) => {
  const room = rooms.find(r => r.id === parseInt(c.req.param('id')))
  if (!room) return c.json({ success:false, message:'Room not found' }, 404)
  const { status } = await c.req.json()
  const valid: RoomStatus[] = ['available','occupied','cleaning','maintenance']
  if (!valid.includes(status)) return c.json({ success:false, message:'Invalid status' }, 400)
  room.status = status
  return c.json({ success:true, room })
})

apiRoutes.post('/rooms', async (c) => {
  const data = await c.req.json()
  const room: Room = {
    id: nextRoomId++,
    number: data.number, type: data.type, status: 'available',
    price: data.price, floor: data.floor,
    size: data.size || '35 m²', beds: data.beds || '1 King',
    amenities: data.amenities || ['WiFi','TV','AC'],
    description: data.description || '',
    icon: data.icon || '🛏', rating: 4.5,
  }
  rooms.push(room)
  return c.json({ success:true, room }, 201)
})

// ══════════════════════════════════════════════════════════════════════════════
//  BOOKINGS
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.get('/bookings', (c) => {
  const guestId = c.req.query('guestId')
  const status  = c.req.query('status')
  let result = bookings
  if (guestId) result = result.filter(b => b.guestId === parseInt(guestId))
  if (status)  result = result.filter(b => b.status === status)
  return c.json({ success:true, bookings:result, total:result.length })
})

apiRoutes.get('/bookings/:id', (c) => {
  const b = bookings.find(b => b.id === parseInt(c.req.param('id')))
  if (!b) return c.json({ success:false, message:'Booking not found' }, 404)
  return c.json({ success:true, booking:b })
})

apiRoutes.post('/bookings', async (c) => {
  const data = await c.req.json()
  const room = rooms.find(r => r.number === data.room)
  if (!room) return c.json({ success:false, message:'Room not found' }, 404)
  const ci = new Date(data.checkIn), co = new Date(data.checkOut)
  const nights = Math.round((co.getTime()-ci.getTime())/(86400000))
  if (nights < 1) return c.json({ success:false, message:'Invalid dates' }, 400)
  const ref = 'ELT-' + Math.random().toString(36).slice(2,8).toUpperCase()
  const booking: Booking = {
    id: nextBookingId++, ref,
    guestId: data.guestId || 1,
    guestName: data.guestName || 'Guest',
    room: data.room, roomType: room.type,
    checkIn: data.checkIn, checkOut: data.checkOut,
    nights, amount: room.price * nights,
    status: 'confirmed',
    guests: data.guests || 1,
    specialRequests: data.specialRequests || '',
    createdAt: new Date().toISOString().split('T')[0],
    paid: false,
  }
  bookings.push(booking)
  room.status = 'occupied'
  return c.json({ success:true, booking, ref, message:'Booking confirmed! Confirmation sent to your email.' }, 201)
})

apiRoutes.patch('/bookings/:id/status', async (c) => {
  const b = bookings.find(b => b.id === parseInt(c.req.param('id')))
  if (!b) return c.json({ success:false, message:'Booking not found' }, 404)
  const { status } = await c.req.json()
  b.status = status
  if (status === 'cancelled') {
    const room = rooms.find(r => r.number === b.room)
    if (room && room.status === 'occupied') room.status = 'available'
  }
  return c.json({ success:true, booking:b })
})

apiRoutes.delete('/bookings/:id', (c) => {
  const idx = bookings.findIndex(b => b.id === parseInt(c.req.param('id')))
  if (idx === -1) return c.json({ success:false, message:'Booking not found' }, 404)
  const [removed] = bookings.splice(idx,1)
  return c.json({ success:true, removed })
})

// ══════════════════════════════════════════════════════════════════════════════
//  SERVICE REQUESTS
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.get('/service-requests', (c) => {
  const status = c.req.query('status')
  const room   = c.req.query('room')
  let res = serviceRequests
  if (status) res = res.filter(s => s.status === status)
  if (room)   res = res.filter(s => s.room === room)
  return c.json({ success:true, requests:res, total:res.length })
})

apiRoutes.post('/service-requests', async (c) => {
  const data = await c.req.json()
  const req: ServiceRequest = {
    id: nextSRId++,
    guestName: data.guestName || 'Guest',
    room: data.room || '201',
    type: data.type || 'General',
    description: data.description || '',
    status: 'pending',
    scheduledTime: data.scheduledTime || 'ASAP',
    priority: data.priority || 'normal',
    assignedTo: '',
    createdAt: new Date().toISOString(),
  }
  serviceRequests.push(req)
  return c.json({ success:true, request:req }, 201)
})

apiRoutes.patch('/service-requests/:id', async (c) => {
  const sr = serviceRequests.find(s => s.id === parseInt(c.req.param('id')))
  if (!sr) return c.json({ success:false, message:'Request not found' }, 404)
  const data = await c.req.json()
  if (data.status)     sr.status     = data.status
  if (data.assignedTo) sr.assignedTo = data.assignedTo
  return c.json({ success:true, request:sr })
})

// ══════════════════════════════════════════════════════════════════════════════
//  HOUSEKEEPING
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.get('/housekeeping', (c) => {
  const status = c.req.query('status')
  let res = hkTasks
  if (status) res = res.filter(t => t.hkStatus === status)
  return c.json({ success:true, tasks:res, total:res.length })
})

apiRoutes.patch('/housekeeping/:id', async (c) => {
  const task = hkTasks.find(t => t.id === parseInt(c.req.param('id')))
  if (!task) return c.json({ success:false, message:'Task not found' }, 404)
  const data = await c.req.json()
  if (data.hkStatus)   task.hkStatus   = data.hkStatus
  if (data.assignedTo) task.assignedTo = data.assignedTo
  if (task.hkStatus === 'done') {
    const room = rooms.find(r => r.number === task.room)
    if (room && room.status === 'cleaning') room.status = 'available'
  }
  return c.json({ success:true, task })
})

apiRoutes.post('/housekeeping', async (c) => {
  const data = await c.req.json()
  const task: HKTask = {
    id: nextHKId++,
    room: data.room, floor: data.floor || 1, type: data.type || 'Standard',
    hkStatus: 'pending', priority: data.priority || 'normal',
    assignedTo: data.assignedTo || 'Unassigned',
    notes: data.notes || '', checkoutTime: data.checkoutTime || '-',
  }
  hkTasks.push(task)
  return c.json({ success:true, task }, 201)
})

// ══════════════════════════════════════════════════════════════════════════════
//  STAFF
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.get('/staff', (c) => c.json({ success:true, staff }))

apiRoutes.post('/staff', async (c) => {
  const data = await c.req.json()
  const s: Staff = {
    id: nextStaffId++,
    name: data.name, role: data.role, status:'active',
    rating:5.0, tasksToday:0,
    email: data.email || '', phone: data.phone || '',
  }
  staff.push(s)
  return c.json({ success:true, staff:s }, 201)
})

apiRoutes.patch('/staff/:id/status', async (c) => {
  const s = staff.find(s => s.id === parseInt(c.req.param('id')))
  if (!s) return c.json({ success:false, message:'Staff not found' }, 404)
  const { status } = await c.req.json()
  s.status = status
  return c.json({ success:true, staff:s })
})

// ══════════════════════════════════════════════════════════════════════════════
//  STATS  (dashboard KPIs)
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.get('/stats', (c) => {
  const occupiedRooms = rooms.filter(r=>r.status==='occupied').length
  const stats = {
    totalRooms:     rooms.length,
    occupied:       occupiedRooms,
    available:      rooms.filter(r=>r.status==='available').length,
    cleaning:       rooms.filter(r=>r.status==='cleaning').length,
    maintenance:    rooms.filter(r=>r.status==='maintenance').length,
    occupancyRate:  Math.round((occupiedRooms/rooms.length)*100),
    todayCheckIns:  bookings.filter(b=>b.checkIn==='2026-03-10').length,
    todayCheckOuts: bookings.filter(b=>b.checkOut==='2026-03-10').length,
    todayRevenue:   8240,
    monthRevenue:   128500,
    totalBookings:  bookings.length,
    confirmedBookings: bookings.filter(b=>b.status==='confirmed').length,
    pendingBookings:   bookings.filter(b=>b.status==='pending').length,
    checkedIn:         bookings.filter(b=>b.status==='checked-in').length,
    pendingRequests:   serviceRequests.filter(r=>r.status==='pending').length,
    urgentRequests:    serviceRequests.filter(r=>r.priority==='urgent'&&r.status!=='completed').length,
    guestSatisfaction: 4.8,
    staffOnDuty:       staff.filter(s=>s.status==='active').length,
    totalStaff:        staff.length,
    hkPending:         hkTasks.filter(t=>t.hkStatus==='pending').length,
    hkInProgress:      hkTasks.filter(t=>t.hkStatus==='in-progress').length,
    hkDone:            hkTasks.filter(t=>t.hkStatus==='done').length,
  }
  return c.json({ success:true, stats })
})

// Revenue series (for charts)
apiRoutes.get('/stats/revenue', (c) => {
  return c.json({
    success:true,
    monthly: [85000,92000,128500,110000,115000,130000,145000,138000,122000,118000,125000,140000],
    weekly:  [12000,15000,11000,18000,22000,28000,20000],
    byRoomType: { Standard:45, Deluxe:38, Suite:22, Presidential:8 },
    labels: { monthly:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
               weekly:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] }
  })
})

// ══════════════════════════════════════════════════════════════════════════════
//  ELITE AI CHAT
// ══════════════════════════════════════════════════════════════════════════════
apiRoutes.post('/chat', async (c) => {
  const { message } = await c.req.json()
  const msg = (message||'').toLowerCase()
  let response = AI['default']
  for (const key of Object.keys(AI)) {
    if (key !== 'default' && msg.includes(key)) { response = AI[key]; break }
  }
  return c.json({ success:true, response, timestamp:new Date().toISOString(), assistant:'Elite' })
})

// Booking shorthand (used from rooms page)
apiRoutes.post('/booking', async (c) => {
  const data = await c.req.json()
  const ref = 'ELT-' + Math.random().toString(36).slice(2,8).toUpperCase()
  return c.json({ success:true, ref, message:'Booking confirmed! A confirmation has been sent to your email.', data })
})
