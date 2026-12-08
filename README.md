# MediSlot — Clinic Appointment Booking System

Full-stack healthcare scheduling application built with **React + Vite**, **Node.js + Express**, and **MongoDB + Mongoose**.

---

## Project Structure

```text
advance/
├── src/                      # React + Vite frontend
│   ├── assets/               # Brand mark SVG
│   ├── components/           # Navbar, AppointmentCard, ProtectedRoute
│   ├── context/              # AuthContext (user, token, role)
│   ├── pages/                # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
│   ├── services/             # Fetch API client, authService, appointmentService, constants
│   ├── App.jsx
│   └── main.jsx
├── backend/                  # Express + Mongoose REST API
│   ├── config/               # MongoDB connection (db.js)
│   ├── controllers/          # authController, doctorController, appointmentController
│   ├── events/               # EventEmitter instance (appointmentEvents.js)
│   ├── listeners/            # Domain event listeners (appointmentListener.js)
│   ├── middleware/           # requestLogger, authGuard, authorize, validateAppointment, errorHandler
│   ├── models/               # User, Doctor, Appointment schemas & indexes
│   ├── routes/               # authRoutes, doctorRoutes, appointmentRoutes
│   ├── utils/                # generateAppointmentNo, seedDoctors
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .env.example
└── package.json
```

---

## Environment Setup

Never commit real `.env` files to GitHub. Both `.env` and `backend/.env` are excluded via `.gitignore`.

### 1. Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secure_jwt_secret
PORT=5000
```

### 2. Frontend (`.env`)
Copy `.env.example` to `.env` and configure:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## Installation & Running

### Backend
```powershell
cd backend
npm install
npm run dev
```

On startup, the backend connects to MongoDB, seeds 4 sample doctors (including 1 unavailable doctor) if the `doctors` collection is empty, and seeds a default clinician user for testing the Doctor Panel:
- **Doctor Email:** `doctor@medislot.clinic`
- **Doctor Password:** `Doctor@123`

### Frontend
From the repository root:
```powershell
npm install
npm run dev
```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new user (always assigns `patient` role) and return 1h JWT |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user with bcrypt password check and return 1h JWT |
| `GET` | `/api/v1/doctors` | Public | List all clinic doctors and availability |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Update doctor availability or consultation details |
| `POST` | `/api/v1/appointments` | Patient | Validate & create booking, compute fee server-side, prevent double booking (`409`) |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first with doctor details |
| `GET` | `/api/v1/appointments/doctor` | Doctor | List clinic appointments for Doctor Panel workflow management |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Patient | Cancel a `booked` appointment and release its slot |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status along `booked → checked-in → in-consultation → completed` |

---

## Richardson Maturity Model (RMM) Assessment

MediSlot implements **Richardson Maturity Model Level 2**:

1. **Resources (Level 1):** Exposes distinct, noun-centric resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/auth/login`) rather than a single RPC endpoint.
2. **HTTP Verbs & Status Codes (Level 2):** Uses semantically appropriate HTTP methods (`GET` for retrieval, `POST` for creation, `PATCH` for partial state transitions like cancellation, availability, and status updates) alongside accurate HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`).
3. **Why not Level 3:** Responses return clean JSON payloads without embedded HATEOAS hypermedia `_links` controls, keeping the API at Level 2.
