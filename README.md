# Elite BOT – Luxury Hotel Management System

> A full-featured hotel management platform with role-based portals for Guests, Front Desk Staff, and Administrators.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js v18 or higher** — download from [nodejs.org](https://nodejs.org) (choose LTS)

### macOS / Linux
```bash
bash setup.sh     # install dependencies (first time only)
bash start.sh     # start the server + opens browser
```

### Windows
```
Double-click  setup.bat    ← first time only
Double-click  start.bat    ← to launch
```

### Manual (any OS)
```bash
npm install        # install dependencies (first time only)
npm start          # start the server
```

Then open **http://localhost:3000** in your browser.

---

## 🔑 Login Credentials

| Role | URL | Email | Password |
|------|-----|-------|----------|
| **Guest** | http://localhost:3000/login?role=guest | guest@elite.com | guest123 |
| **Front Desk Staff** | http://localhost:3000/login?role=staff | staff@elite.com | staff123 |
| **Administrator** | http://localhost:3000/login?role=admin | admin@elite.com | admin123 |

> **Quick Demo** (no login needed): Visit any dashboard directly:
> - Guest dashboard: http://localhost:3000/guest-dashboard?role=guest
> - Staff front desk: http://localhost:3000/frontdesk?role=staff
> - Admin dashboard: http://localhost:3000/admin?role=admin

---

## 📋 Features

### 👤 Guest Portal
- Personal dashboard with current booking details
- Browse & book rooms with live availability
- Service requests (room service, housekeeping, spa, etc.)
- My reservations & booking history
- AI concierge chat support
- Loyalty points tracking

### 🛎 Front Desk Staff Portal
- Today's arrivals & departures
- Room status grid (available / occupied / cleaning / maintenance)
- Walk-in check-in form
- Guest service request management
- Housekeeping quick overview
- Staff on-duty status

### 🔑 Admin Portal
- Analytics dashboard with Chart.js visualisations
  - Revenue trends (monthly / weekly)
  - Room occupancy donut chart
  - Bookings by room type
  - Check-in / check-out weekly bar chart
  - Guest satisfaction scores
- Full room inventory management
- All reservations overview
- Staff management (add, view, update status)
- Revenue breakdown (rooms / F&B / spa)

### 🏠 Rooms (role-aware)
- Guests: browse & book available rooms, price filter, amenity chips
- Staff / Admin: update room status, assign guests, live stats row

### 📅 Bookings (role-aware)
- Guests: view personal bookings, calendar view, availability
- Staff / Admin: all bookings, status updates, new reservations form

### 🧹 Housekeeping
- Room board with status & priority
- Assign staff, start / complete tasks
- Today's schedule
- Team performance tracker
- Quick maintenance reporting

### 💬 Support Chat
- AI concierge with pre-trained responses for 15+ hotel topics
- Staff live message view
- Role-specific UI

---

## 🗂 Project Structure

```
elite-bot/
├── server.ts              ← Node.js entry point (run this)
├── package.json
├── tsconfig.json
├── setup.sh / setup.bat   ← first-time setup scripts
├── start.sh  / start.bat  ← launch scripts
└── src/
    └── routes/
        ├── layout.ts      ← shared HTML layout, sidebar, topBar
        ├── api.ts         ← all REST API routes (in-memory data)
        ├── auth.ts        ← login / signup / logout pages
        ├── landing.ts     ← public landing page
        ├── guest.ts       ← guest dashboard
        ├── frontdesk.ts   ← front desk dashboard
        ├── admin.ts       ← admin analytics dashboard
        ├── rooms.ts       ← rooms page (role-aware)
        ├── booking.ts     ← bookings page (role-aware)
        ├── housekeeping.ts← housekeeping management
        └── chat.ts        ← support chat page
```

---

## 🔌 API Endpoints

All endpoints are under `/api`:

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login → returns token + role |
| POST | `/api/auth/register` | Register new guest account |
| GET  | `/api/auth/me` | Get current user (requires `Authorization: Bearer <token>`) |
| GET  | `/api/rooms` | List rooms (filter: `?type=Deluxe&status=available`) |
| GET  | `/api/rooms/:id` | Get single room |
| PATCH | `/api/rooms/:id/status` | Update room status |
| GET  | `/api/bookings` | List bookings (filter: `?guestId=1&status=confirmed`) |
| POST | `/api/bookings` | Create booking |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| DELETE | `/api/bookings/:id` | Delete booking |
| GET  | `/api/service-requests` | List service requests |
| POST | `/api/service-requests` | Create service request |
| GET  | `/api/housekeeping` | List housekeeping tasks |
| POST | `/api/housekeeping` | Create task |
| PATCH | `/api/housekeeping/:id` | Update task |
| GET  | `/api/staff` | List staff |
| POST | `/api/staff` | Add staff member |
| GET  | `/api/stats` | Dashboard KPIs |
| GET  | `/api/stats/revenue` | Revenue chart data |
| POST | `/api/chat` | Elite AI chat response |

---

## ⚙️ Configuration

To change the port (default: 3000):
```bash
PORT=8080 npm start        # macOS / Linux
set PORT=8080 && npm start # Windows
```

---

## 💡 Notes

- **Data is in-memory** — all data resets when the server restarts. This is by design for a demo/prototype. To persist data, you could replace the in-memory arrays in `src/routes/api.ts` with a database (SQLite, PostgreSQL, etc.).
- **No build step required** — `tsx` runs TypeScript directly.
- **Internet required for CDN resources** — the UI loads Tailwind CSS, FontAwesome, Chart.js, and Axios from CDN. Ensure you have internet access when running.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend framework | [Hono](https://hono.dev) |
| Runtime | Node.js 18+ via `@hono/node-server` |
| TypeScript execution | [tsx](https://github.com/privatenumber/tsx) |
| Frontend styling | Tailwind CSS (CDN) |
| Icons | Font Awesome 6 (CDN) |
| Charts | Chart.js (CDN) |
| HTTP client (frontend) | Axios (CDN) |
| Fonts | Google Fonts – Inter + Playfair Display |

---

*Elite BOT © 2026 – Luxury Redefined*
