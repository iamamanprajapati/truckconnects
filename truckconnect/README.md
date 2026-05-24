# 🚛 TruckConnect — ट्रकConnect

**India's smartest freight load matching platform.** Connect truck owners with cargo senders, solve the "खाली वापसी" (empty return) problem, get live GPS tracking, and pay securely — all in one place.

---

## 🎯 Features

- **Two user roles + Admin**: Truck Owner, Cargo Sender, Admin
- **OTP-based authentication** (dev OTP is always `123456`)
- **Truck & trip management** — post return routes, set capacity & price
- **Real-time search & booking** with filters (route, date, truck type, capacity, price)
- **Razorpay advance payment** (25% upfront, demo mode works without real keys)
- **Live GPS tracking** with Socket.io — driver shares position, sender sees animated truck on Leaflet map
- **Halt detection** — alerts if truck stationary 2+ hours
- **Public tracking links** — share with anyone (no login needed)
- **Hindi + English** UI with toggle
- **Notifications** — real-time via WebSocket + persistent in DB
- **Ratings & reviews** — after every delivery
- **Admin dashboard** — user management, trip monitor, revenue reports

---

## 🛠️ Tech Stack

**Backend:** Node.js + Express + TypeScript + Prisma + PostgreSQL + Socket.io + JWT + Razorpay + Zod
**Frontend:** React 18 + Vite + TypeScript + Tailwind + Zustand + React Query + Leaflet + Recharts + react-hot-toast

---

## 🚀 Quick Start

### 1. Start infrastructure (PostgreSQL + Redis)

```bash
cd truckconnect
docker compose up -d
```

Postgres listens on **localhost:5433** (not 5432) so it does not clash with a Mac Postgres already on 5432.

### 2. Backend setup

```bash
cd backend
cp .env.example .env       # already created with dev defaults
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev                # http://localhost:3000
```

### 3. Frontend setup (in a new terminal)

```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```

Open **http://localhost:5173** and you're ready.

---

## 🔐 Demo Accounts (after seeding)

All accounts use OTP `123456` in dev mode.

| Role | Phone | Name |
|------|-------|------|
| **Admin** | `9999999999` | Admin |
| **Truck Owner** | `9000000001` | Rajesh Kumar (Delhi) |
| **Truck Owner** | `9000000002` | Mohammed Imran (Mumbai) |
| **Cargo Sender** | `9100000001` | Amit Sharma (Delhi) |
| **Cargo Sender** | `9100000002` | Priya Patel (Mumbai) |

---

## 📡 API Highlights

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/send-otp` | Send 6-digit OTP (logs to console in dev) |
| `POST /api/auth/verify-otp` | Returns JWT access + refresh tokens |
| `GET /api/trips?from=Delhi&to=Mumbai&date=2026-05-25` | Search trips |
| `POST /api/trips` | Post a return trip (truck owner) |
| `POST /api/bookings` | Cargo sender requests a booking |
| `PUT /api/bookings/:id/accept` | Truck owner accepts |
| `POST /api/payments/create-order` | Create Razorpay order for advance |
| `POST /api/payments/verify` | Verify Razorpay signature |
| `POST /api/tracking/start/:tripId` | Begin trip + GPS tracking |
| `POST /api/tracking/update/:tripId` | Driver pushes location (every 30s) |
| `GET /api/tracking/public/:trackingCode` | Public tracking page data — no auth |

### Socket.io namespaces

- `/tracking` — driver emits `location_update`, server emits `location_changed`, `eta_update`, `truck_halted`
- `/notifications` — server emits `new_notification`

---

## 🗺️ How GPS Tracking Works

1. **Driver** opens `/owner/tracking/:tripId` and taps **Start Trip**.
2. Browser asks for geolocation permission — once granted, position is watched continuously.
3. Each position update is:
   - Pushed via Socket.io to all viewers (sender, public link)
   - POSTed to `/api/tracking/update/:tripId` for DB storage
4. **Sender** opens `/sender/track/:bookingId` and sees the orange truck animate on the map.
5. ETA & remaining distance update on every location change.
6. If movement < 2 km across 4 updates over 1+ hour → **halt alert**.

The system uses **OpenStreetMap + Leaflet** (free, no API keys).

---

## 💳 Payment Flow

1. Sender requests booking → truck owner accepts.
2. Sender clicks **Pay Advance** (25% of total).
3. Frontend calls `/api/payments/create-order` — backend creates Razorpay order.
4. Razorpay checkout opens in a popup. UPI / card / netbanking / wallet supported.
5. On success, frontend calls `/api/payments/verify` — backend verifies HMAC signature.
6. Booking status updates to `ADVANCE_PAID`. Truck owner is notified.
7. Remaining 80% collected at delivery (cash or future digital).

**In dev mode** without real Razorpay keys, the system enters a "demo" flow that auto-verifies — so you can test the full booking → payment → tracking experience end-to-end.

---

## 🏗️ Project Structure

```
truckconnect/
├── backend/
│   ├── src/
│   │   ├── config/         # DB, Redis, Socket.io, Razorpay
│   │   ├── middleware/     # auth, roleCheck, rateLimit, errors, zod-validate
│   │   ├── modules/        # auth, users, trucks, trips, bookings, tracking, payments, notifications, admin
│   │   ├── utils/          # jwt, otp, distance (Haversine), geocode, logger
│   │   └── app.ts          # entry point
│   ├── prisma/             # schema + seed
│   └── uploads/            # local file storage (swap for S3 in prod)
└── frontend/
    ├── src/
    │   ├── components/     # ui, layout, maps, shared
    │   ├── pages/          # Landing, auth, truck-owner, cargo-sender, shared, public, admin
    │   ├── store/          # Zustand auth, tracking, notification stores
    │   ├── hooks/          # useSocket, useGeolocation, useNotifications, useRazorpay
    │   ├── services/       # Axios + service per module
    │   └── utils/          # i18n (Hindi/English), formatters, constants (50 cities)
    └── public/icons/
```

---

## 🩹 Troubleshooting

### `P1010: User postgres was denied access`

Usually Prisma is talking to **the wrong Postgres** (often macOS Homebrew Postgres on port **5432**, not Docker).

1. From `truckconnect/`: `docker compose ps` — `truckconnect-postgres` should be **running**.
2. `.env` must use port **5433**:  
   `DATABASE_URL=postgresql://postgres:password@localhost:5433/truckconnect`
3. Recreate containers and DB:

```bash
cd truckconnect
docker compose down -v
docker compose up -d
sleep 5
cd backend
npx prisma migrate dev --name init
npm run prisma:seed
```

If you still use port 5432, stop local Postgres first: `brew services stop postgresql@15` (version may vary).

---

## 🔧 Environment Variables (`backend/.env`)

```bash
DATABASE_URL=postgresql://postgres:password@localhost:5433/truckconnect
JWT_SECRET=truckconnect-super-secret-key-please-change-in-prod-min-32-chars
JWT_REFRESH_SECRET=truckconnect-refresh-secret-key-please-change-in-prod
RAZORPAY_KEY_ID=rzp_test_xxxxx          # optional in dev (demo mode kicks in)
RAZORPAY_KEY_SECRET=xxxxx
FRONTEND_URL=http://localhost:5173
PORT=3000
NODE_ENV=development
# Production SMS:
MSG91_API_KEY=xxxxx
```

For Razorpay test cards: `4111 1111 1111 1111` / any future date / CVV `123`.

---

## 🔒 Security

- JWT (7-day access + 30-day refresh) stored in httpOnly cookies + Authorization header.
- Rate limiting: 100 req/min global, 10 OTP/hr per phone.
- Zod validates every request body / query.
- Prisma prevents SQL injection.
- CORS configured to frontend domain only.
- Helmet sets security headers.
- File uploads: max 5MB, jpg/png/pdf only.

---

## 🚧 Production Checklist

- [ ] Replace dev OTP (`123456`) with **MSG91** real SMS — see `src/utils/otp.ts`
- [ ] Set real **Razorpay** keys
- [ ] Set strong unique `JWT_SECRET` (≥ 32 chars)
- [ ] Configure **S3** for file uploads (currently `/uploads`)
- [ ] Add proper Redis for `cache` (current in-memory works but won't scale)
- [ ] Configure HTTPS / TLS termination
- [ ] Enable Razorpay webhook for delayed payment confirmation

---

## ✅ Status — fully implemented

- ✅ Phase 1: Foundation (Docker, Prisma, JWT, OTP)
- ✅ Phase 2: Core Features (truck management, trips, bookings)
- ✅ Phase 3: Payments & Tracking (Razorpay, Socket.io, GPS, public link)
- ✅ Phase 4: Notifications & Polish (real-time, i18n, ratings)
- ✅ Phase 5: Production-ready (seed, error handling, loading states)

Built with ❤️ for India's transport ecosystem.
