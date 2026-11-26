# Med.Help - Technical Architecture & Security Blueprint

## 1. Requirements Analysis

### 1.1 Functional Requirements
- **Patient Portal (Web App)**:
  - Account registration, login, and profile management (name, phone, address, gender, date of birth).
  - Browse verified doctors filtered by 6 clinical specialities.
  - Interactive 7-day slot availability picker (10:00 AM to 09:00 PM, 30-min intervals; today's slots constrained to at least 1 hour from current time; booked slots concealed).
  - Instant appointment booking with atomic double-booking prevention.
  - Appointment list management: view upcoming visits, cancel bookings (instantly releasing booked slots), and simulated digital payment.
  - Simulated payment flow: 1.5s simulated network delay, generates unique transaction ID, updates appointment state to paid, strictly blocked (HTTP 403) in production mode.
- **Unified Admin & Doctor Portal**:
  - Unified authentication interface with role toggle (Admin vs. Doctor).
  - **Admin Capabilities**:
    - Central dashboard with platform metrics (doctor count, appointment totals, registered patients, platform earnings).
    - Doctor directory management (availability toggle).
    - New doctor onboarding with profile photo upload, specialization, degree, experience, and consultation fees.
    - Global appointment monitoring and administrative cancellation.
  - **Doctor Capabilities**:
    - Dedicated dashboard showing net earnings (from paid or completed consultations), total unique patients, and recent bookings.
    - Schedule management: view booked consultations, mark consultations completed, or cancel consultations.
    - Profile settings: update consultation fee, address, and live availability status.

### 1.2 Non-Functional Requirements
- **Security & Privacy**: Zero trust role authorization via JWT; strict extraction of user/doctor identities from verified token claims; strict mitigation of NoSQL injection, XSS, and mass assignment; password hashes strictly excluded from all API responses and logs.
- **Reliability & Availability**: Database abstraction featuring automatic fallback to `mongodb-memory-server` when external database instances are unreachable.
- **Performance**: Sub-100ms API response time for slot checks; responsive frontend design at 375px (mobile), 768px (tablet), and 1280px (desktop).
- **Compliance & Anonymity Constraint**: To ensure privacy and focus purely on clinical service demonstration, **no city, region, state, or hospital name appears anywhere** in the UI, seed data, documentation, or codebase.

### 1.3 Assumptions & Out of Scope
- **Assumptions**: Local demonstration environment; doctors are real publicly registered medical professionals whose names and degrees are verifiable; operational fees, schedule availability, and ratings are demo configurations.
- **Out of Scope**: Real payment gateway integration (Stripe/Razorpay live charges); processing real protected health information (PHI/HIPAA); multi-tenant cloud SaaS deployment.

---

## 2. Architecture & Request Flow

### 2.1 System Component Diagram

```mermaid
flowchart TD
    subgraph Clients["Frontend Clients"]
        PatientApp["Patient Web App<br/>(Port 5173 - React + Vite)"]
        AdminDoctorApp["Unified Admin/Doctor Portal<br/>(Port 5174 - React + Vite)"]
    end

    subgraph Gateway["Security & Routing Gateway"]
        Helmet["Helmet (Secure HTTP Headers)"]
        CORS["CORS Policy (Ports 5173, 5174)"]
        RateLimit["Rate Limiting Middleware"]
        AuthMiddleware["JWT Role Guards<br/>(authUser, authDoctor, authAdmin)"]
    end

    subgraph API["Backend API (Port 4000 - Node ESM)"]
        UserCtrl["User Controller"]
        DocCtrl["Doctor Controller"]
        AdminCtrl["Admin Controller"]
        PayCtrl["Demo Payment Controller"]
    end

    subgraph Storage["Data & Storage Layer"]
        Mongoose["Mongoose ODM (Schema & Indexes)"]
        PrimaryDB[("Primary MongoDB")]
        MemoryDB[("Memory Server Fallback")]
        LocalStorage["Static File Storage<br/>(uploads/doctors)"]
    end

    PatientApp --> Helmet
    AdminDoctorApp --> Helmet
    Helmet --> CORS --> RateLimit --> AuthMiddleware

    AuthMiddleware --> UserCtrl
    AuthMiddleware --> DocCtrl
    AuthMiddleware --> AdminCtrl
    AuthMiddleware --> PayCtrl

    UserCtrl --> Mongoose
    DocCtrl --> Mongoose
    AdminCtrl --> Mongoose
    PayCtrl --> Mongoose
    AdminCtrl --> LocalStorage

    Mongoose -->|Primary Connection| PrimaryDB
    Mongoose -.->|Fallback if Unreachable| MemoryDB
```

### 2.2 Appointment Booking & Atomic Double-Booking Prevention Flow

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient Client
    participant API as Booking Controller
    participant DB as MongoDB (Doctor & Appointment)

    Patient->>API: POST /api/user/book-appointment { docId, slotDate, slotTime } (Bearer Token)
    Note over API: Extract userId strictly from verified JWT
    API->>DB: Atomically check and push slot into doctor's slots_booked
    Note over API,DB: Query: { _id: docId, available: true, "slots_booked.<slotDate>": { $ne: slotTime } }<br/>Update: { $push: { "slots_booked.<slotDate>": slotTime } }
    
    alt Slot is already occupied or Doctor unavailable
        DB-->>API: Update matched 0 documents
        API-->>Patient: HTTP 409 Conflict: "Selected slot is no longer available"
    else Slot atomically reserved
        DB-->>API: Doctor document updated successfully
        API->>DB: Create Appointment record with docData & userData snapshots
        alt Unique Index Collision ({ docId, slotDate, slotTime, cancelled: false })
            DB-->>API: Duplicate Key Error (Code 11000)
            API->>DB: Rollback slot reservation ($pull from slots_booked.<slotDate>)
            API-->>Patient: HTTP 409 Conflict: "Slot already booked by concurrent transaction"
        else Appointment Created
            DB-->>API: Appointment Persisted
            API-->>Patient: HTTP 201 Created: { success: true, message: "Appointment booked" }
        end
    end
```

### 2.3 Slot Release upon Cancellation Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Patient / Doctor / Admin
    participant API as Cancel Controller
    participant DB as MongoDB

    Client->>API: POST /api/{role}/cancel-appointment { appointmentId }
    API->>DB: Fetch Appointment by ID
    Note over API: Verify permission (User owns appointment, Doctor is assigned, or Admin)
    API->>DB: Update Appointment status: { cancelled: true }
    API->>DB: Atomic $pull: { "slots_booked.<slotDate>": slotTime } from Doctor document
    DB-->>API: Update confirmation
    API-->>Client: HTTP 200 OK: { success: true, message: "Appointment cancelled and slot released" }
```

### 2.4 Role & Token Identity Model

| Role | Target Entity | Token Claim Structure | Verification Middleware | Identity Source |
| :--- | :--- | :--- | :--- | :--- |
| **Patient (`user`)** | User Document | `{ id: "<userId>", role: "user" }` | `authUser` | `req.body.userId = decoded.id` |
| **Doctor (`doctor`)** | Doctor Document | `{ id: "<docId>", role: "doctor" }` | `authDoctor` | `req.body.docId = decoded.id` |
| **Admin (`admin`)** | System Root | `{ email: "<adminEmail>", role: "admin" }` | `authAdmin` | `req.admin = decoded` |

> [!IMPORTANT]
> `userId` and `docId` are NEVER accepted from client request bodies or query parameters for mutating sensitive state. They are strictly extracted from verified, cryptographically signed JWT tokens in middleware.

---

## 3. Technology Stack & Pinned Specifications

### 3.1 Backend Architecture
- **Runtime**: Node.js v20+ / v24 (ESM: `"type": "module"`)
- **HTTP Engine**: `express` @ `4.22.3`
- **ODM**: `mongoose` @ `8.24.11`
- **Cryptographic Hashing**: `bcrypt` @ `6.0.0` (Work factor: 10 salt rounds)
- **Token Management**: `jsonwebtoken` @ `9.0.2` (HMAC SHA-256)
- **Sanitization & Validation**: `validator` @ `13.15.35`
- **File Upload Security**: `multer` @ `1.4.5-lts.1` (2MB limit, file signature verification)
- **Security Hardening**: `helmet` @ `8.0.0`, `cors` @ `2.8.5`, `express-rate-limit` @ `7.5.0`
- **Environment**: `dotenv` @ `16.4.7`
- **In-Memory Fallback**: `mongodb-memory-server` @ `11.4.0` (zero-dependency automatic fallback)

### 3.2 Frontend & Admin Architecture
- **Framework & Runtime**: React 18 (`18.3.1`) + ReactDOM (`18.3.1`)
- **Build Tool**: Vite (`6.0.7`) + `@vitejs/plugin-react` (`4.3.4`)
- **Client Routing**: `react-router-dom` (`6.28.0`)
- **Styling**: Tailwind CSS (`3.4.17`) + PostCSS (`8.4.49`) + Autoprefixer (`10.4.20`)
- **HTTP Client**: `axios` (`1.7.9`) with automatic auth header interceptors
- **Notifications**: `react-toastify` (`11.0.3`)
- **Typography**: `@fontsource/outfit` (`5.1.1`)
- **Network Ports**:
  - Patient Web App: `http://localhost:5173`
  - Admin & Doctor Portal: `http://localhost:5174`
  - REST API Server: `http://localhost:4000`

---

## 4. Database Schema & Data Modeling

### 4.1 Schema Definitions

#### User Schema (`users`)
```javascript
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  image: { type: String, default: "" },
  phone: { type: String, default: "" },
  gender: { type: String, enum: ["Male", "Female", "Not Selected"], default: "Not Selected" },
  dob: { type: String, default: "Not Selected" },
  address: {
    line1: { type: String, default: "" },
    line2: { type: String, default: "" }
  }
}, { timestamps: true }
```

#### Doctor Schema (`doctors`)
```javascript
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  image: { type: String, required: true },
  speciality: { 
    type: String, 
    required: true, 
    enum: [
      "General physician", 
      "Gynecologist", 
      "Dermatologist", 
      "Pediatricians", 
      "Neurologist", 
      "Gastroenterologist"
    ] 
  },
  degree: { type: String, required: true },
  experience: { type: String, default: "Demo Practice" },
  about: { type: String, required: true },
  available: { type: Boolean, default: true },
  fees: { type: Number, required: true, min: 0 },
  slots_booked: { type: Map, of: [String], default: {} },
  sourceUrl: { type: String, required: true }
}, { timestamps: true }
```

#### Appointment Schema (`appointments`)
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  docId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
  slotDate: { type: String, required: true }, // Format: YYYY-MM-DD
  slotTime: { type: String, required: true }, // Format: hh:mm AM/PM
  userData: {
    name: String,
    email: String,
    phone: String,
    gender: String,
    dob: String
  },
  docData: {
    name: String,
    speciality: String,
    degree: String,
    fees: Number,
    image: String
  },
  amount: { type: Number, required: true },
  date: { type: Number, required: true }, // Epoch timestamp of booking
  cancelled: { type: Boolean, default: false },
  payment: { type: Boolean, default: false },
  isCompleted: { type: Boolean, default: false },
  paymentId: { type: String, default: "" },
  paymentMethod: { type: String, default: "" }
}, { timestamps: true }
```

### 4.2 Database Indexes & Constraints
1. **Compound Partial Unique Index on Appointments**:
   `{ docId: 1, slotDate: 1, slotTime: 1 }` with `{ unique: true, partialFilterExpression: { cancelled: false } }`
   *Guarantees at database storage engine level that two active bookings cannot share the same doctor, date, and time slot.*
2. **User Identity Index**: `{ email: 1 }` (unique)
3. **Doctor Identity Index**: `{ email: 1 }` (unique)
4. **Appointment Queries Indexes**: `{ userId: 1, date: -1 }`, `{ docId: 1, date: -1 }`

---

## 5. API Specification

| Domain | Method | Endpoint Path | Auth Role | Request Body / Params | Success Response | Error Codes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **User** | `POST` | `/api/user/register` | Public | `{ name, email, password }` | `201` `{ success: true, token }` | `400` Bad Request |
| **User** | `POST` | `/api/user/login` | Public | `{ email, password }` | `200` `{ success: true, token }` | `400`, `401` Invalid credentials |
| **User** | `GET` | `/api/user/get-profile` | Patient | Header: `token` | `200` `{ success: true, userData }` | `401` Unauthorized |
| **User** | `POST` | `/api/user/update-profile` | Patient | Multipart or JSON profile updates | `200` `{ success: true, message }` | `400`, `401` |
| **User** | `POST` | `/api/user/book-appointment` | Patient | `{ docId, slotDate, slotTime }` | `201` `{ success: true, message }` | `400`, `401`, `409` Slot booked |
| **User** | `GET` | `/api/user/appointments` | Patient | None | `200` `{ success: true, appointments }` | `401` |
| **User** | `POST` | `/api/user/cancel-appointment`| Patient | `{ appointmentId }` | `200` `{ success: true, message }` | `400`, `401`, `403`, `404` |
| **User** | `POST` | `/api/user/payment-demo` | Patient | `{ appointmentId }` | `200` `{ success: true, paymentId, message }` | `400`, `401`, `403` (Production blocked), `404` |
| **Doctor**| `POST` | `/api/doctor/login` | Public | `{ email, password }` | `200` `{ success: true, token }` | `400`, `401` |
| **Doctor**| `GET` | `/api/doctor/appointments` | Doctor | Header: `dtoken` | `200` `{ success: true, appointments }` | `401` |
| **Doctor**| `POST` | `/api/doctor/complete-appointment`| Doctor | `{ appointmentId }` | `200` `{ success: true, message }` | `400`, `401`, `403`, `404` |
| **Doctor**| `POST` | `/api/doctor/cancel-appointment`| Doctor | `{ appointmentId }` | `200` `{ success: true, message }` | `400`, `401`, `403`, `404` |
| **Doctor**| `GET` | `/api/doctor/dashboard` | Doctor | Header: `dtoken` | `200` `{ success: true, dashData: { earnings, patients, appointments } }` | `401` |
| **Doctor**| `GET` | `/api/doctor/profile` | Doctor | Header: `dtoken` | `200` `{ success: true, profileData }` | `401` |
| **Doctor**| `POST` | `/api/doctor/update-profile`| Doctor | `{ fees, address, available }` | `200` `{ success: true, message }` | `400`, `401` |
| **Admin** | `POST` | `/api/admin/login` | Public | `{ email, password }` | `200` `{ success: true, token }` | `400`, `401` |
| **Admin** | `POST` | `/api/admin/add-doctor` | Admin | Multipart: `{ name, email, password, speciality, degree, experience, about, fees, image }` | `201` `{ success: true, message }` | `400`, `401`, `409` |
| **Admin** | `GET` | `/api/admin/all-doctors` | Admin | Header: `atoken` | `200` `{ success: true, doctors }` | `401` |
| **Admin** | `POST` | `/api/admin/change-availability` | Admin | `{ docId }` | `200` `{ success: true, message }` | `400`, `401`, `404` |
| **Admin** | `GET` | `/api/admin/appointments` | Admin | Header: `atoken` | `200` `{ success: true, appointments }` | `401` |
| **Admin** | `POST` | `/api/admin/cancel-appointment`| Admin | `{ appointmentId }` | `200` `{ success: true, message }` | `400`, `401`, `404` |
| **Admin** | `GET` | `/api/admin/dashboard` | Admin | Header: `atoken` | `200` `{ success: true, dashData }` | `401` |
| **Public**| `GET` | `/api/doctor/list` | Public | None | `200` `{ success: true, doctors }` | `500` |

### 5.1 Demo Payment Specification
```javascript
// POST /api/user/payment-demo
// 1. Guard against production environment:
if (process.env.NODE_ENV === "production") {
  return res.status(403).json({ success: false, message: "Demo payments are disabled in production mode." });
}
// 2. Validate user ownership and appointment state:
// Verify appointment belongs to req.body.userId, is not cancelled, and not already paid.
// 3. Simulated network delay:
await new Promise(resolve => setTimeout(resolve, 1500));
// 4. Update appointment:
appointment.payment = true;
appointment.paymentMethod = "demo_online";
appointment.paymentId = `demo_pay_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
await appointment.save();
```

---

## 6. Directory Structure

```
med-help/
├── docs/
│   ├── BLUEPRINT.md
│   └── DEPENDENCY_AUDIT.md
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── memoryDb.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── doctorController.js
│   │   └── userController.js
│   ├── data/
│   │   └── doctors.json
│   ├── middleware/
│   │   ├── authAdmin.js
│   │   ├── authDoctor.js
│   │   ├── authUser.js
│   │   └── multer.js
│   ├── models/
│   │   ├── appointmentModel.js
│   │   ├── doctorModel.js
│   │   └── userModel.js
│   ├── routes/
│   │   ├── adminRoute.js
│   │   ├── doctorRoute.js
│   │   └── userRoute.js
│   ├── uploads/
│   │   └── doctors/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── doctors/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Banner.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── InitialsAvatar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PaymentModal.jsx
│   │   │   ├── RelatedDoctors.jsx
│   │   │   ├── ScrollToTop.jsx
│   │   │   ├── SpecialityMenu.jsx
│   │   │   └── TopDoctors.jsx
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── Appointment.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyAppointments.jsx
│   │   │   └── MyProfile.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── admin/
│   ├── src/
│   │   ├── components/
│   │   │   ├── InitialsAvatar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   ├── AdminContext.jsx
│   │   │   ├── AppContext.jsx
│   │   │   └── DoctorContext.jsx
│   │   ├── pages/
│   │   │   ├── Admin/
│   │   │   │   ├── AddDoctor.jsx
│   │   │   │   ├── AllAppointments.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   └── DoctorsList.jsx
│   │   │   ├── Doctor/
│   │   │   │   ├── DoctorAppointments.jsx
│   │   │   │   ├── DoctorDashboard.jsx
│   │   │   │   └── DoctorProfile.jsx
│   │   │   └── Login.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── scripts/
│   ├── seedDoctors.js
│   ├── verifyImages.js
│   └── runTests.js
├── package.json
└── README.md
```

---

## 7. Frontend Design & Slot Algorithm

### 7.1 Slot Generation Logic (7-Day Picker)
1. **Window**: Today through Day + 6 (7 consecutive dates).
2. **Standard Hours**: 10:00 AM to 09:00 PM in 30-minute intervals (`10:00 AM`, `10:30 AM`, ... `08:30 PM`).
3. **Today's Temporal Boundary**:
   - Calculate current timestamp + 60 minutes (`Date.now() + 3600000`).
   - The first eligible slot for today must have its start time $\ge$ current time + 1 hour.
   - If current time is past 08:00 PM, today has 0 available slots.
4. **Collision Filtering**:
   - For chosen date $D$, inspect `doctor.slots_booked[D]`.
   - If slot string exists in `slots_booked[D]`, it is filtered out and hidden from the user interface.

### 7.2 Image Fallback Strategy
- Every doctor avatar component uses an `<img onError={handleError}>` listener.
- If the image fails to load or returns HTTP 404/500, the image is hidden and replaced by a rendered `InitialsAvatar` component:
  - Formatted circular badge with medical accent color.
  - Extracts the first letter of first name and last name (e.g., "Dr. Sunita Sharma" $\rightarrow$ "SS").

### 7.3 Currency & Typography
- **Currency**: `₹` (Indian Rupee) standard on all fees, earnings, and payment displays.
- **Font**: Outfit font imported via `@fontsource/outfit`.
- **Disclaimer**: Every footer displays: *"Demo project. Fees and availability are sample data."*

---

## 8. Doctor Data Sourcing & Verification Protocol

### 8.1 Speciality Distribution (15 Real Doctors)
| Speciality | Required Quota | Verified Sourcing Target |
| :--- | :--- | :--- |
| **General physician** | Min 2 (Planned: 3) | Verified national medical directory listings |
| **Gynecologist** | Min 2 (Planned: 3) | Certified obstetrics & gynecology specialists |
| **Dermatologist** | Min 2 (Planned: 2) | Registered dermatology and cosmetic surgeons |
| **Pediatricians** | Min 2 (Planned: 3) | Certified child health and pediatric practitioners |
| **Neurologist** | Min 2 (Planned: 2) | Accredited clinical neurologists |
| **Gastroenterologist**| Min 2 (Planned: 2) | Verified surgical and clinical gastroenterologists |

### 8.2 Strict Fact-Checking Checklist
1. **Name**: Exact name prefixed by "Dr." as published in official institutional registries.
2. **Degree**: Verifiable medical degrees (MBBS, MD, MS, DM, MCh, DNB). No fabricated degrees.
3. **Speciality**: Aligned directly with official certification.
4. **Bio / About**: Purely objective summary stating speciality, qualifications, and clinical discipline.
5. **Geographical & Institutional Redaction**: **NO city, region, state, or hospital name** may be retained. All geographical markers are strictly redacted.
6. **Profile Photo**: Genuine publicly published profile portraits. Downloaded and validated locally (dimensions $\ge 200 \times 200$px, file size $< 2$MB). No AI-generated or stock illustrations. Never hotlinked.
7. **Source URL**: Every doctor record must include a public reference URL documenting their professional credentials.

---

## 9. Security & Hardening Architecture

1. **Password Security**: Bcrypt cost factor 10. Passwords stripped in Mongoose schema queries (`select: false`) and sanitized in responses.
2. **Token Security**: Strict HMAC SHA-256 signatures with 256-bit secret. Separate token headers (`token`, `dtoken`, `atoken`) or role claim checks preventing privilege confusion.
3. **Input Sanitization**: Email normalized and validated with `validator.isEmail()`. Strong password requirement ($\ge 8$ chars).
4. **NoSQL Injection Prevention**: Mongoose strict schema casting prevents operator injection (`$gt`, `$ne` in request bodies).
5. **CORS Allowlist**: Restricted exclusively to origin ports `http://localhost:5173` and `http://localhost:5174`.
6. **Upload Hardening**:
   - Multer memory or disk buffer with strict 2MB limit.
   - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`.
   - Magic-byte verification: JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), WEBP (`52 49 46 46`).
   - File renaming: Cryptographic UUID or timestamp-based filenames to prevent directory traversal (`../`).
7. **Production Guard on Demo Payments**: HTTP 403 Forbidden returned immediately when `NODE_ENV === "production"`.

---

## 10. Scalability & Operational Readiness

- **Database Performance**: Lean Mongoose queries (`.lean()`) for read operations; partial compound indexes to minimize index RAM overhead.
- **Stateless Architecture**: Zero session state on server; allows horizontal scaling behind reverse proxies.
- **Structured Error Handling**: Centralized error middleware emitting consistent JSON payloads: `{ success: false, message: "..." }`.

---

## 11. Testing & Verification Suite

### 11.1 The 30-Point Test Matrix (`npm test`)

| ID | Category | Test Scenario Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **T01** | Auth | Register new user with valid credentials | HTTP 201 + valid JWT |
| **T02** | Auth | Register user with duplicate email | HTTP 400 Duplicate Email |
| **T03** | Auth | Register user with weak password (<8 chars) | HTTP 400 Validation Error |
| **T04** | Auth | Login user with correct credentials | HTTP 200 + valid JWT |
| **T05** | Auth | Login user with incorrect password | HTTP 401 Unauthorized |
| **T06** | Auth | Doctor login with seeded credentials | HTTP 200 + valid dtoken |
| **T07** | Auth | Admin login with environment credentials | HTTP 200 + valid atoken |
| **T08** | Security | Verify password hash is excluded from user profile API | `userData.password` is undefined |
| **T09** | Security | Verify password hash is excluded from doctor profile API | `profileData.password` is undefined |
| **T10** | Security | Verify password hash is excluded from doctor list API | All `doctor.password` undefined |
| **T11** | RBAC | Patient attempting to access admin route | HTTP 401/403 Forbidden |
| **T12** | RBAC | Doctor attempting to access user private route | HTTP 401/403 Forbidden |
| **T13** | RBAC | Request with forged / malformed JWT token | HTTP 401 Unauthorized |
| **T14** | Booking | Patient books available future slot | HTTP 201 + Slot stored in doctor slots_booked |
| **T15** | Booking | Patient attempts to book already booked slot | HTTP 409 Conflict |
| **T16** | Concurrency| Simultaneous parallel booking requests for identical slot | Exactly 1 succeeds (201), 1 fails (409) |
| **T17** | Booking | Attempt to book slot for unavailable doctor | HTTP 400 / 409 Doctor Unavailable |
| **T18** | Booking | Slot picker respects >1 hour future rule for today | Historical/immediate slots rejected |
| **T19** | Cancellation| Patient cancels owned appointment | HTTP 200 + Appointment cancelled: true |
| **T20** | Cancellation| Cancellation releases slot from doctor slots_booked | Slot time removed from slots_booked map |
| **T21** | Re-booking | Re-booking a previously cancelled slot | HTTP 201 + Successful reservation |
| **T22** | Security | Patient attempts to cancel someone else's appointment | HTTP 403 Forbidden / Not Found |
| **T23** | Payment | Demo payment executed on valid active appointment | HTTP 200 + payment: true + demo paymentId |
| **T24** | Payment | Demo payment blocked on cancelled appointment | HTTP 400 Bad Request |
| **T25** | Payment | Duplicate payment attempt on already paid appointment | HTTP 400 Already Paid |
| **T26** | Security | Demo payment returns HTTP 403 when NODE_ENV=production | HTTP 403 Forbidden |
| **T27** | Doctor Flow | Doctor marks an appointment completed | HTTP 200 + isCompleted: true |
| **T28** | Doctor Flow | Doctor dashboard aggregates accurate earnings & patients| Earnings match sum of paid/completed |
| **T29** | Admin Flow | Admin toggles doctor availability | HTTP 200 + availability toggled |
| **T30** | Upload | Upload rejected if file size exceeds 2MB or invalid MIME | HTTP 400 / Multer error |

### 11.2 Image Verification Specification (`npm run verify:images`)
Automated node script inspecting all 15 doctor portrait files in `backend/uploads/doctors/` and `frontend/public/doctors/`:
- Verifies physical file presence.
- Inspects binary headers to confirm genuine JPEG/PNG/WEBP.
- Checks image dimensions ($\ge 200 \times 200$px).
- Verifies file size ($< 2$MB).
- Prints structured pass/fail status table and exits with code 1 if any test fails.

---

## 12. Development Roadmap & Key Decisions

```mermaid
flowchart LR
    M1["M1: Blueprint & Audit"] --> M2["M2: Backend & DB Fallback"]
    M2 --> M3["M3: Doctor Data Sourcing"]
    M3 --> M4["M4: Frontend App"]
    M4 --> M5["M5: Admin Portal"]
    M5 --> M6["M6: Tests & Security Audit"]
```

| Milestone | Deliverable | Acceptance Criteria |
| :--- | :--- | :--- |
| **M1: Architecture & Dependencies** | `BLUEPRINT.md` & `DEPENDENCY_AUDIT.md` | Complete architectural specification and clean supply-chain audit. |
| **M2: Backend API & Database** | Express API, Mongoose Models, Memory DB | Server runs on Port 4000; automatic fallback to in-memory DB if Atlas is unreachable. |
| **M3: Doctor Sourcing & Images** | 15 Real Doctors, `doctors.json`, Validated Photos | 6 specialities ($\ge 2$ each), zero city/region/hospital names, local photos verified. |
| **M4: Patient Frontend App** | Port 5173 React Client | 7-day slot picker, speciality filter, booking & demo payment, initials avatar fallback. |
| **M5: Unified Admin/Doctor Portal** | Port 5174 React Client | Unified auth, Admin doctor management & stats, Doctor dashboard & appointment actions. |
| **M6: Verification & QA** | 30-Point Test Suite & Image Audit | 30/30 tests pass, `verify:images` passes, zero high/critical vulnerabilities. |
