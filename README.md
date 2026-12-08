# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (AWDF)  
**Student Roll No.:** `24DCE007`  
**Architecture:** Full-Stack React + Vite, Node.js + Express, MongoDB + Mongoose

---

## 1. Project Overview

**MediSlot** is a clinical outpatient appointment scheduling system designed for patients and doctors. Patients can register, log in, select a specialist, choose a morning time slot (`09:00`–`12:30`), pick between in-person or video consultations (with automatic 80% telehealth fee calculation), filter their appointment ledger, and cancel booked appointments. Doctors access a lazy-loaded Doctor Panel to manage live consultation queues (`booked → checked-in → in-consultation → completed`) and toggle clinic availability.

---

## 2. Features

- **Role-Based Authentication & Routing:** JWT-based stateless authentication (`1h` expiry) with bcrypt password hashing; registration strictly assigns `patient` role; `ProtectedRoute` isolates patient (`/book`, `/my-appointments`) and doctor (`/doctor`) views.
- **Appointment Booking & Fee Engine:** Server-side fee calculation (`in-person = consultationFee`, `video = Math.round(consultationFee * 0.8)`), unique `appointmentNo` generation, unavailable doctor rejection (`400`), and double-booking prevention (`409`).
- **Appointment Lifecycle & Cancellation:** Patients can cancel `booked` appointments (`PATCH /api/v1/appointments/:id/cancel`), immediately freeing the slot for re-booking. Doctors advance statuses strictly along `booked → checked-in → in-consultation → completed`.
- **Combined Filtering:** Patient appointment ledger combines Status and Visit Type filters in-memory on the fetched schedule array.
- **In-Memory Caching (`node-cache`):** `GET /api/v1/doctors` caches doctor records under key `doctors:all` (`TTL = 60s`) with `X-Cache: MISS` / `X-Cache: HIT` headers and invalidation via `cache.del('doctors:all')` on `PATCH /api/v1/doctors/:id`.
- **Event-Driven Background Processing:** Node.js `EventEmitter` (`appointment-booked`) triggers asynchronous 2-second SMS reminder simulation (`listeners/reminderListener.js`) without blocking `HTTP 201` responses.
- **Code Splitting:** `DoctorPanel` is lazy-loaded via `React.lazy` and `Suspense` (`"Loading doctor tools..."`).

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router DOM 7, Context API, React Hooks, CSS Custom Properties |
| **Backend** | Node.js, Express 4, `node-cache`, Node `EventEmitter`, `cors`, `dotenv` |
| **Database** | MongoDB, Mongoose 8 (3 collections: `User`, `Doctor`, `Appointment`) |
| **Security** | `bcrypt` password hashing, `jsonwebtoken` (JWT 1h), role authorization middleware |

---

## 4. Project Structure

```text
advance/
├── public/
│   └── medislot-mark.svg
├── src/
│   ├── assets/
│   │   └── medislot-mark.svg
│   ├── components/
│   │   ├── AppointmentCard.jsx / .css
│   │   ├── Navbar.jsx / .css
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── BookAppointmentPage.jsx / .css
│   │   ├── DoctorPanel.jsx / .css
│   │   ├── LoginPage.jsx / .css
│   │   └── MyAppointmentsPage.jsx / .css
│   ├── services/
│   │   ├── apiClient.js
│   │   ├── appointmentService.js
│   │   ├── authService.js
│   │   └── constants.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   ├── appointmentListener.js
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/
│   │   ├── cache.js
│   │   ├── generateAppointmentNo.js
│   │   └── seedDoctors.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 5. Installation Instructions

### Backend Setup
```powershell
cd backend
npm install
npm run dev
```

On startup, the backend connects to MongoDB, seeds 4 sample doctors (including 1 unavailable doctor: `Dr. Kabir Malhotra`), and seeds a clinician account for Doctor Panel verification:
- **Email:** `doctor@medislot.clinic`
- **Password:** `Doctor@123`

### Frontend Setup
From the repository root:
```powershell
npm install
npm run dev
```

To build the production bundle:
```powershell
npm run build
```

---

## 6. Environment Configuration

Real `.env` files are excluded from version control via `.gitignore`.

### Backend (`backend/.env.example` → `backend/.env`)
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secure_jwt_secret
PORT=5000
```

### Frontend (`.env.example` → `.env`)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 7. API Endpoint Table

| Method | Endpoint | Middleware / Role | Status Codes | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | `201`, `400`, `409` | Register new user (always `patient`), return 1h JWT |
| `POST` | `/api/v1/auth/login` | Public | `200`, `400`, `401` | Authenticate with email/password, return 1h JWT |
| `GET` | `/api/v1/doctors` | Public (`node-cache`) | `200` | Fetch doctors (`X-Cache: MISS` / `HIT`, TTL 60s) |
| `PATCH` | `/api/v1/doctors/:id` | `authGuard`, `doctor` | `200`, `400`, `401`, `403`, `404` | Update doctor availability/details & invalidate `doctors:all` |
| `POST` | `/api/v1/appointments` | `authGuard`, `patient`, `validateAppointment` | `201`, `400`, `401`, `403`, `404`, `409` | Book appointment, compute fee, emit `appointment-booked` |
| `GET` | `/api/v1/appointments/my` | `authGuard`, `patient` | `200`, `401`, `403` | Fetch logged-in patient's appointments (newest first, doctor populated) |
| `GET` | `/api/v1/appointments/doctor` | `authGuard`, `doctor` | `200`, `401`, `403` | Fetch clinic appointments for Doctor Panel |
| `PATCH` | `/api/v1/appointments/:id/cancel` | `authGuard`, `patient` | `200`, `400`, `401`, `403`, `404` | Cancel `booked` appointment and free slot |
| `PATCH` | `/api/v1/appointments/:id/status` | `authGuard`, `doctor` | `200`, `400`, `401`, `403`, `404` | Advance status (`booked → checked-in → in-consultation → completed`) |

---

## 8. Richardson Maturity Model (RMM) Explanation

MediSlot operates at **Richardson Maturity Model Level 2**:

1. **Level 1 (Resources):** Uses distinct, resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/my`, `/api/v1/appointments/:id/cancel`) rather than a single RPC endpoint.
2. **Level 2 (HTTP Verbs & Status Codes):** Maps operations to standard HTTP verbs (`GET` for reads, `POST` for creation, `PATCH` for partial state updates) and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
3. **Why not Level 3:** Responses return clean JSON resources without embedded HATEOAS hypermedia `_links` navigation controls.

---

## 9. Before / After Lazy Loading Bundle Measurements

Measured directly from Vite (`vite build`) on the MediSlot frontend:

| Build Configuration | Main JS Bundle | Main JS (gzip) | Main CSS Bundle | Separate `DoctorPanel` Chunks |
| :--- | :--- | :--- | :--- | :--- |
| **Before `React.lazy` (Eager import)** | `297.94 kB` (`index-C1cQoUGs.js`) | `92.01 kB` | `19.34 kB` | None (bundled in main entry) |
| **After `React.lazy` + `Suspense`** | `291.39 kB` (`index-Bewzvfku.js`) | `91.18 kB` | `16.61 kB` | `DoctorPanel-Cc_gMdYH.js` (`8.03 kB`, gzip `2.49 kB`) + `DoctorPanel-DalI_YQm.css` (`2.73 kB`) |

**Result:** Initial main JS decreased by **6.55 kB** (`297.94 kB → 291.39 kB`), and `DoctorPanel` JS/CSS (`10.76 kB` combined) only downloads when an authenticated doctor navigates to `/doctor`.

---

## 10. Cache MISS / HIT Response Timings (`GET /api/v1/doctors`)

Measured against the live Express server (`http://127.0.0.1:5000/api/v1/doctors`) with cache invalidated via `PATCH /api/v1/doctors/:id` before each MISS:

### Express Server Processing Time (`requestLogger`)

| Attempt | `X-Cache: MISS` (MongoDB Query) | `X-Cache: HIT` (`node-cache`) |
| :--- | :--- | :--- |
| Request 1 | `4.78 ms` | `0.72 ms` |
| Request 2 | `2.73 ms` | `0.57 ms` |
| Request 3 | `3.30 ms` | `0.57 ms` |
| **Average** | **`3.60 ms`** | **`0.62 ms`** |

*(End-to-end client `fetch` loopback round-trip times recorded in the same run: MISS `[8.14, 12.64, 11.08] ms`, average `10.62 ms`; HIT `[11.01, 15.14, 7.91] ms`, average `11.35 ms`, which includes local HTTP socket setup overhead. Server-side processing drops from `3.60 ms` to `0.62 ms` — **5.8× faster**.)*

---

## 11. EventEmitter Explanation (`appointment-booked`)

`backend/events/appointmentEvents.js` exports a singleton instance extending Node's `EventEmitter`. When `POST /api/v1/appointments` saves a booking to MongoDB, `appointmentController.js` emits `appointment-booked` with `{ appointmentNo, doctorName, date, timeSlot }` and immediately returns `HTTP 201`.

`backend/listeners/reminderListener.js` listens asynchronously, wraps work in `try/catch` so listener failures never crash Express, logs `[REMINDER] start`, waits 2 seconds (`setTimeout`), and logs `[REMINDER] done`:

```text
[REMINDER] start | 2026-12-08T08:51:47.314Z | MS-2026-2506BB | Dr. Ananya Deshmukh | 2026-12-22 11:30
[2026-12-08T08:51:47.314Z] POST /api/v1/appointments 201 - 14.64 ms
[REMINDER] done  | 2026-12-08T08:51:49.319Z | MS-2026-2506BB | SMS reminder sent for 2026-12-22 11:30
```

The client received `HTTP 201` at `08:51:47.315Z` (`20.53 ms`), while `[REMINDER] done` completed **2,005 ms later** at `08:51:49.319Z`.

---

## 12. Scaling Analysis (3 Instances Behind a Load Balancer)

If three MediSlot backend instances run behind a load balancer:

1. **`node-cache` is process-local:** Each Node.js process keeps its own RAM map. If Instance A handles `PATCH /api/v1/doctors/:id` and calls `cache.del('doctors:all')`, Instances B and C still serve stale cached doctor data until their 60s TTL expires.
2. **`EventEmitter` is process-local:** Events emitted on Instance A only trigger listeners inside Instance A. If Instance A crashes or restarts during the 2-second reminder delay, the background reminder is permanently lost with no retry or dead-letter queue.
3. **Concurrent double-booking race conditions:** Two patients requesting the same `(doctorId, date, timeSlot)` simultaneously can land on Instance A and Instance B. Both may pass an application-level `Appointment.findOne(...)` check before either inserts. (Our MongoDB partial unique index catches the collision with error `11000` / `409`, while multi-step workflows still need atomic coordination.)

### Production Recommendations
- **Shared Caching:** Replace `node-cache` with **Redis** so all three instances read/write and invalidate the same `doctors:all` cache key.
- **Distributed Events / Background Jobs:** Replace in-memory `EventEmitter` with a message broker (**RabbitMQ**, **Kafka**, or Redis-backed BullMQ) for durable, retryable, cross-instance reminder processing.
- **Concurrency Control:** Use **MongoDB multi-document ACID transactions** or atomic conditional writes (`findOneAndUpdate` with `upsert`) paired with unique partial indexes.
- **Stateless Architecture:** Because authentication uses signed **JWT Bearer tokens** rather than server-side session memory, any instance behind the load balancer can authenticate and authorize any request independently.

---

## 13. Screenshots & Verification Evidence

Observed sample MongoDB `Appointment` document returned by `POST /api/v1/appointments`:
```json
{
  "_id": "6b17c523968b531fed1c51f4",
  "appointmentNo": "MS-2026-2506BB",
  "patientId": "6b17c523968b531fed1c51ef",
  "doctorId": {
    "_id": "6b17c0d113ff277bab28e7eb",
    "name": "Dr. Ananya Deshmukh",
    "specialization": "Internal Medicine",
    "consultationFee": 750
  },
  "date": "2026-12-22",
  "timeSlot": "11:30",
  "visitType": "video",
  "fee": 600,
  "status": "booked",
  "createdAt": "2026-12-08T08:51:47.306Z",
  "updatedAt": "2026-12-08T08:51:47.306Z"
}
```

### Required Report Screenshots Checklist
1. `MyAppointmentsPage` with combined Status & Visit Type filters and `AppointmentCard` components *(capture in browser at `http://localhost:5173/my-appointments`)*.
2. Postman `POST /api/v1/appointments` `HTTP 201` response *(capture in Postman)*.
3. Postman `HTTP 409` double-booking response *(capture in Postman)*.
4. `npm run build` terminal output showing `DoctorPanel` lazy chunk *(captured above: `DoctorPanel-Cc_gMdYH.js 8.03 kB`)*.
5. Browser DevTools Network tab under **Slow 3G** throttling showing `"Loading doctor tools..."` and `DoctorPanel` chunk download *(capture in Chrome DevTools)*.
6. Postman headers showing `X-Cache: MISS` and `X-Cache: HIT` with response times *(capture in Postman)*.
7. Terminal console logs showing `POST 201` completing before `[REMINDER] done` *(captured above)*.
8. MongoDB Compass viewing `medislot.appointments` document *(capture in MongoDB Compass)*.
