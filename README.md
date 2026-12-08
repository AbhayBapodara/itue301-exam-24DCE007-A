# MediSlot — Clinic Appointment Booking System

**Examination:** ITUE301 AWDF (Advanced Web Development Frameworks) – SET B  
**Roll No.:** `24DCE007`  
**Repository:** `itue301-exam-24DCE007-A`

---

## 1. Project Overview

**MediSlot** is a full-stack outpatient clinic appointment booking system built with **React + Vite** on the frontend and **Node.js + Express + MongoDB (Mongoose)** on the backend. It provides separate portals for patients (registration, appointment booking with dynamic fee calculation, combined filtering, and cancellation) and clinicians (lazy-loaded Doctor Panel for live status progression and availability management), backed by JWT authentication, `node-cache` response caching, and asynchronous `EventEmitter` background processing.

---

## 2. Main Features

- **Separate Patient & Doctor Portals:** Patient portal at `/` (login & registration) and restricted clinician portal at `/doctor/login` enforcing role separation.
- **Role-Based Route & API Protection:** `ProtectedRoute` on React Router; `authGuard` (1h JWT) and `authorize(...roles)` middleware on Express.
- **Controlled Booking & Dynamic Fee Calculation:** 30-minute morning slots (`09:00`–`12:30`), derived fee computed during render on frontend and recalculated authoritatively on backend (`in-person = consultationFee`, `video = Math.round(consultationFee * 0.8)`).
- **Double-Booking Prevention & Slot Reuse:** Rejects duplicate active bookings with `HTTP 409`; cancelling a `booked` appointment reopens the slot for re-booking.
- **Strict Doctor Workflow:** Enforces sequential transitions `booked → checked-in → in-consultation → completed`.
- **Combined Filtering:** Combines Status and Visit Type filters on the fetched patient appointments array.
- **Code Splitting:** Lazy-loads `DoctorPanel` via `React.lazy` and `Suspense` (`"Loading doctor tools..."`).
- **Response Caching (`node-cache`):** Caches `GET /api/v1/doctors` under key `doctors:all` (`TTL = 60s`) with `X-Cache: MISS`/`HIT` headers and invalidation via `cache.del('doctors:all')`.
- **Asynchronous Event Processing:** Emits `appointment-booked` after `HTTP 201` response and executes a non-blocking 2-second simulated SMS reminder in `listeners/reminderListener.js`.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router DOM 7, Context API, React Hooks, Custom CSS |
| **Backend** | Node.js 26, Express 4, `node-cache`, Node `EventEmitter`, `cors`, `dotenv` |
| **Database** | MongoDB Server, Mongoose 8 (`User`, `Doctor`, `Appointment` collections) |
| **Auth & Security** | `bcrypt` password hashing, `jsonwebtoken` (1h JWT), role-based middleware |

---

## 4. Complete Folder Structure

```text
MediSlot/
├── frontend/
│   ├── public/
│   │   └── medislot-mark.svg
│   ├── src/
│   │   ├── assets/
│   │   │   └── medislot-mark.svg
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx / .css
│   │   │   ├── Navbar.jsx / .css
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx / .css
│   │   │   ├── DoctorLoginPage.jsx
│   │   │   ├── DoctorPanel.jsx / .css
│   │   │   ├── LoginPage.jsx / .css
│   │   │   └── MyAppointmentsPage.jsx / .css
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   ├── apiClient.js
│   │   │   ├── appointmentService.js
│   │   │   ├── authService.js
│   │   │   └── constants.js
│   │   ├── hooks/
│   │   │   └── useDocumentTitle.js
│   │   ├── utils/
│   │   │   └── dateFormat.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   ├── appointmentListener.js
│   │   └── reminderListener.js
│   ├── utils/
│   │   ├── cache.js
│   │   ├── generateAppointmentNo.js
│   │   └── seedDoctors.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── screenshots/
│   ├── task1/
│   ├── task2/
│   ├── task3/
│   ├── task4/
│   └── task5/
│
├── reports/
│   └── 24DCE007_SetB_Report.pdf
│
├── README.md
└── .gitignore
```

---

## 5. Frontend Setup Commands

```powershell
cd frontend
npm install
npm run dev
```

To build the production bundle:
```powershell
cd frontend
npm run build
```

---

## 6. Backend Setup Commands

```powershell
cd backend
npm install
npm run dev
```

On startup, `backend/server.js` connects to MongoDB, seeds 4 sample doctors (including 1 unavailable doctor: `Dr. Kabir Malhotra`), and seeds a default clinician user (`doctor@medislot.clinic` / `Doctor@123`).

---

## 7. MongoDB Configuration

- Local MongoDB service runs on `127.0.0.1:27017`, database `medislot`.
- Connection is managed in `backend/config/db.js` via `mongoose.connect(process.env.MONGO_URI)`.
- Three Mongoose collections are defined (`User`, `Doctor`, `Appointment`) with `timestamps: true`.

---

## 8. Environment Variables

Real `.env` files are excluded from Git via `.gitignore`. Copy the `.env.example` templates before running:

### Backend (`backend/.env.example` → `backend/.env`)
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

### Frontend (`frontend/.env.example` → `frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 9. API Endpoints

| Method | Endpoint | Access / Middleware | Status Codes | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | `200` | API health check |
| `POST` | `/api/v1/auth/register` | Public | `201`, `400`, `409` | Register user (always assigns `patient` role) & issue 1h JWT |
| `POST` | `/api/v1/auth/login` | Public | `200`, `400`, `401` | Verify email & bcrypt password, issue 1h JWT |
| `GET` | `/api/v1/doctors` | Public (`node-cache`) | `200` | Fetch doctors list (`X-Cache: MISS`/`HIT`, TTL 60s) |
| `PATCH` | `/api/v1/doctors/:id` | `authGuard`, `authorize('doctor')` | `200`, `400`, `401`, `403`, `404` | Update doctor details/availability & invalidate `doctors:all` |
| `POST` | `/api/v1/appointments` | `authGuard`, `authorize('patient')`, `validateAppointment` | `201`, `400`, `401`, `403`, `404`, `409` | Create booking, compute fee, emit `appointment-booked` |
| `GET` | `/api/v1/appointments/my` | `authGuard`, `authorize('patient')` | `200`, `401`, `403` | Return logged-in patient's appointments (newest first, doctor populated) |
| `GET` | `/api/v1/appointments/doctor` | `authGuard`, `authorize('doctor')` | `200`, `401`, `403` | Return clinic appointments populated with patient & doctor details |
| `PATCH` | `/api/v1/appointments/:id/cancel` | `authGuard`, `authorize('patient')` | `200`, `400`, `401`, `403`, `404` | Cancel `booked` appointment and reopen slot |
| `PATCH` | `/api/v1/appointments/:id/status` | `authGuard`, `authorize('doctor')` | `200`, `400`, `401`, `403`, `404` | Advance status (`booked → checked-in → in-consultation → completed`) |

**Richardson Maturity Model (Level 2):** Uses resource-oriented URIs (Level 1) combined with semantic HTTP verbs (`GET`, `POST`, `PATCH`) and accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`) (Level 2), returning JSON without HATEOAS `_links`.

---

## 10. Authentication & Authorization

- Passwords are hashed with `bcrypt` (`10` salt rounds) in `authController.js`.
- JWT tokens contain `{ id, role }` and expire in `1h`.
- `POST /api/v1/auth/register` ignores any client-supplied role and strictly assigns `patient`.
- `authGuard` validates the `Authorization: Bearer <token>` header and loads the user from MongoDB.
- `authorize(...roles)` rejects unauthorized roles with `HTTP 403`.
- On the frontend, `AuthContext` manages `user`, `token`, and `role`; `ProtectedRoute` isolates patient routes (`/book`, `/my-appointments`) from `/doctor`; `/` serves patient login/registration while `/doctor/login` serves doctor login only; HTTP `401` triggers automatic logout and redirect.

---

## 11. Database Schemas & Booking Rules

- **User:** `name`, `email` (unique), `password` (`select: false`), `phone`, `role` (`patient` | `doctor`).
- **Doctor:** `name`, `specialization`, `consultationFee`, `isAvailable`.
- **Appointment:** `appointmentNo` (unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (`YYYY-MM-DD`), `timeSlot` (8 slots `09:00`–`12:30`), `visitType` (`in-person` | `video`), `fee`, `status`.
  - Indexes: `{ doctorId: 1, date: 1, timeSlot: 1 }` (unique partial index for active statuses) and `{ patientId: 1, date: -1 }`.
- **Booking Rules:** Doctor must exist and have `isAvailable: true`; duplicate active slot returns `409`; fee is calculated server-side (80% rounded for video); only `booked` appointments can be cancelled (releasing the slot); doctor transitions must follow `booked → checked-in → in-consultation → completed`; Mongoose `ValidationError`, duplicate `11000`, and `CastError` are handled in `errorHandler.js`.

---

## 12. `React.lazy` and `Suspense`

`DoctorPanel` is imported lazily in `frontend/src/App.jsx`:
```jsx
const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));
```
Wrapped inside `<Suspense fallback={<DoctorSuspenseFallback />}>` displaying `"Loading doctor tools..."`, ensuring patient bundles do not download clinician dashboard code upfront.

---

## 13. Caching Implementation (`node-cache`)

`backend/utils/cache.js` configures `NodeCache({ stdTTL: 60 })` with cache key `doctors:all`. `GET /api/v1/doctors` queries MongoDB on a miss (`X-Cache: MISS`), caches the `.lean()` result for 60 seconds, serves subsequent reads from memory (`X-Cache: HIT`), and `PATCH /api/v1/doctors/:id` calls `cache.del('doctors:all')` to prevent stale reads.

---

## 14. `EventEmitter` Implementation

`backend/events/appointmentEvents.js` exports a shared `EventEmitter` singleton. After saving an appointment, `createAppointment` emits `appointment-booked` (`appointmentNo`, `doctorName`, `date`, `timeSlot`) and immediately sends `HTTP 201`. `backend/listeners/reminderListener.js` handles the event asynchronously inside a `try/catch` block, logs `[REMINDER] start`, waits 2 seconds, and logs `[REMINDER] done`.

---

## 15. Performance Measurements (Observed)

### Vite Bundle Size (Before vs After `React.lazy`)
| Build Configuration | Main JS Bundle | Main CSS | Separate `DoctorPanel` Chunks |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` (Eager) | `297.94 kB` (`gzip: 92.01 kB`) | `19.34 kB` | None |
| After `React.lazy` + `Suspense` | `291.39 kB` (`gzip: 91.18 kB`) | `16.61 kB` | `8.03 kB` JS (`gzip: 2.49 kB`) + `2.73 kB` CSS |

### Cache MISS vs HIT Timings (`GET /api/v1/doctors`)
| Attempt | Server `requestLogger` (`X-Cache: MISS`) | Server `requestLogger` (`X-Cache: HIT`) |
| :--- | :--- | :--- |
| 1 | `4.78 ms` | `0.72 ms` |
| 2 | `2.73 ms` | `0.57 ms` |
| 3 | `3.30 ms` | `0.57 ms` |
| **Average** | **`3.60 ms`** | **`0.62 ms`** |

*(Client `fetch` localhost round-trip averages in the same test: MISS `10.62 ms` `[8.14, 12.64, 11.08]`, HIT `11.35 ms` `[11.01, 15.14, 7.91]` due to local socket setup.)*

### Asynchronous EventEmitter Timing
- `[REMINDER] start`: `2026-12-08T08:51:47.314Z`
- `POST /api/v1/appointments 201`: `2026-12-08T08:51:47.314Z` (`14.64 ms` server / `20.53 ms` client)
- `[REMINDER] done`: `2026-12-08T08:51:49.319Z` (`2,005 ms` after HTTP 201)

---

## 16. Scaling Analysis (3 Instances Behind a Load Balancer)

- **`node-cache` is local to each process:** Invalidating `doctors:all` on Instance A leaves stale caches on Instances B and C. **Fix:** Use shared **Redis**.
- **`EventEmitter` is process-local:** Reminders only execute on the emitting instance and are lost on process restart. **Fix:** Use a distributed broker (**RabbitMQ** or **Kafka**).
- **Double-booking race conditions:** Concurrent requests across instances can pass read checks simultaneously. **Fix:** Use **MongoDB transactions / atomic `findOneAndUpdate`** alongside unique partial indexes.
- **Stateless architecture:** Signed JWT Bearer tokens allow any backend instance behind the load balancer to verify requests without sticky sessions.

---

## 17. Screenshots

Evidence checklists for manual GUI captures are organized under `screenshots/`:
- `screenshots/task1/` — React pages, `AppointmentCard`, booking form, Doctor Panel
- `screenshots/task2/` — Combined filters, loading/error states, `npm run build` output, Slow 3G Network tab
- `screenshots/task3/` — Postman register/login, `requestLogger` logs, `401`/`403` errors, validation `400`
- `screenshots/task4/` — MongoDB Compass collections/documents, Postman `201`, `409`, cancellation & status transitions
- `screenshots/task5/` — Postman `X-Cache: MISS`/`HIT`, invalidation, async `[REMINDER]` logs

---

## 18. How to Run the Complete Application

1. Start MongoDB locally (`127.0.0.1:27017`).
2. Start the backend API:
   ```powershell
   cd backend
   npm run dev
   ```
3. In a second terminal, start the React frontend:
   ```powershell
   cd frontend
   npm run dev
   ```
4. Open **Patient Portal** at `http://localhost:5173/` or **Doctor Portal** at `http://localhost:5173/doctor/login`.
