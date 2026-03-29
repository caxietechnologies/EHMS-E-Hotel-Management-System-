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
npm install              # frontend deps
cd src/backend && npm install   # backend deps
cd ../..
```

**Two terminals (recommended):**

Terminal 1 — backend API:
```bash
npm run dev:backend
```

Terminal 2 — React (Vite):
```bash
npm run dev
```

Then open the URL Vite prints (usually **http://localhost:5175**) in your browser.

Backend runs on **http://localhost:3001** (API only).

### Production (single process)

Build the Vite app into `dist/`, then run the backend. It serves the **React SPA** and **`/api`** from the **same origin** (default port **3001**):

```bash
npm run start:prod
```

Open **http://localhost:3001** in your browser. `/api/*` is unchanged; the UI loads `/` and client-side routes (`/login`, `/admin`, etc.) fall back to `index.html`.

If `dist/index.html` is missing, the backend behaves like **API-only** (JSON at `/`).

Windows shortcut: `start-prod.bat` · macOS/Linux: `bash start-prod.sh`

---

## 🌐 Deployment Guide

Use this as a practical production setup:
- **Frontend**: Netlify
- **Backend API**: any Node-capable host (Render, Railway, Fly.io, Azure App Service, etc.)
- **Database**: Supabase (PostgreSQL)

### 1) Frontend on Netlify

1. Push this repo to GitHub.
2. In Netlify, click **Add new site** → **Import from Git**.
3. Select the repo and configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Add environment variable in Netlify:
   - `VITE_API_BASE_URL=https://<your-backend-domain>`
5. Deploy.

If your frontend uses client-side routes (`/login`, `/admin`, etc.), add a redirect file so deep links work:

Create `public/_redirects`:
```txt
/* /index.html 200
```

### 2) Backend on a backend hosting provider

Deploy the backend from `src/backend` as a Node service.

Typical settings:
- **Root directory**: `src/backend`
- **Install command**: `npm install`
- **Start command**: `npm run start`
- **Node version**: 18+
- **Environment variables**:
  - `PORT` (provided automatically by most hosts)
  - `DATABASE_URL` (Supabase Postgres connection string)
  - `JWT_SECRET` (strong random string)
  - `CORS_ORIGIN` (your Netlify URL, e.g. `https://elite-bot.netlify.app`)

After deploy, note the backend URL and set it as `VITE_API_BASE_URL` in Netlify.

### 3) Database on Supabase

1. Create a new Supabase project.
2. Copy the Postgres connection string from **Project Settings** → **Database**.
3. Set backend env var:
   - `DATABASE_URL=postgresql://...`
4. Create required tables (bookings, rooms, users, staff, housekeeping, service_requests, etc.) using SQL migrations or Supabase SQL editor.
5. (Recommended) Enable backups and add Row Level Security policies as needed.

### 4) Intranet deployment (local server)

For on-prem/local network usage (no public internet exposure):

1. On the host machine (server inside your LAN), clone the repo and install dependencies.
2. Build and run production mode:
   ```bash
   npm run start:prod
   ```
3. Bind the service to a LAN-accessible interface and open firewall port (default `3001`).
4. Access from other devices on the same network:
   - `http://<server-ip>:3001`
5. (Recommended for internal security) place Nginx or Caddy in front with HTTPS using an internal CA certificate.

For always-on operation on Linux, run with `systemd` or PM2 so the app restarts after reboot.

---

## 🔑 Login Credentials

| Role | React URL | Email | Password |
|------|----------|-------|----------|
| **Guest** | http://localhost:5175/login | guest@elite.com | guest123 |
| **Front Desk Staff** | http://localhost:5175/login | staff@elite.com | staff123 |
| **Administrator** | http://localhost:5175/login | admin@elite.com | admin123 |

After `npm run start:prod`, use **http://localhost:3001/login** (same credentials).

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
├── setup.sh / setup.bat   ← first-time setup scripts
├── start.sh  / start.bat  ← launch scripts
├── index.html             ← React app entry (Vite)
├── package.json           ← React frontend workspace (root)
└── src/
    ├── App.tsx, main.tsx, pages/, lib/   ← React source (Vite)
    └── backend/
        ├── server.ts          ← Node.js entry point (run this)
        ├── package.json
        ├── tsconfig.json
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

## 🧑‍💻 Dev workflow

From repo root, run backend and frontend in **separate terminals** (see above).

- Frontend: URL shown by Vite (default **http://localhost:5175**; if that port is busy, Vite picks the next free port — check the terminal).
- Backend: `http://localhost:3001`
- API from the browser: `http://<vite-host>:<vite-port>/api/*` (proxied to the backend)

### Port already in use (5175)

Stop the old Vite process, or set another port:

```bash
# Git Bash / macOS / Linux
VITE_DEV_PORT=5180 npm run dev
```

**Windows PowerShell:**

```powershell
$env:VITE_DEV_PORT=5180; npm run dev
```

### Two-terminal workflow (recommended)

Terminal 1 (backend):

```bash
npm run dev:backend
```

Terminal 2 (frontend):

```bash
npm run dev:frontend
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

To change the backend port (default: 3001):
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
