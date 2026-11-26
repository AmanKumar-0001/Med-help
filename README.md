# Med.Help - Doctor Appointment Booking Platform

Med.Help is a full-stack MERN (MongoDB, Express, React, Node.js) doctor appointment booking platform designed for clinical discovery and appointment scheduling.

The system features three integrated interfaces:
- **Patient Web App**: Browse verified doctors across multiple specialities, view real clinic and hospital locations with interactive inline maps, schedule appointments, manage booked visits, and complete simulated demo payments.
- **Admin Portal**: Manage the clinical doctor catalog, onboard new doctors with profile photos and clinic addresses, toggle clinical availability, and monitor platform-wide appointment statistics.
- **Doctor Portal**: Doctor dashboard for authenticated practitioners to manage their appointment schedules, update consultation fees, adjust clinic addresses, and track realized consultation earnings.

> **Demo Notice**: Med.Help is an educational and portfolio demonstration project. Consultation fees and schedule availability slots are sample demonstration data.

---

## Tech Stack & Architecture

- **Backend**: Node.js (ESM), Express.js 4, Mongoose 8, MongoDB Memory Server (automatic zero-config fallback), JWT, Bcrypt, Multer, Helmet, Express Rate Limit, CORS.
- **Patient Frontend**: React 18, Vite 6, Tailwind CSS, React Router DOM 6, React Toastify, Axios.
- **Admin & Doctor Portal**: React 18, Vite 6, Tailwind CSS, React Router DOM 6, React Toastify, Axios.
- **Testing & Verification**: Built-in 41-scenario end-to-end and security test suite, automated doctor image auditor, and verified clinic address audit verifier.

### Project Structure

```text
Med-help/
├── backend/                  # Express REST API service (Port 4000)
│   ├── config/               # Database and MongoDB Memory Server config
│   ├── controllers/          # User, Doctor, and Admin controllers
│   ├── data/                 # Seed data (doctors.json with 15 verified doctors)
│   ├── middleware/           # Auth tokens, Multer image upload filters
│   ├── models/               # Mongoose schemas (User, Doctor, Appointment)
│   ├── routes/               # API route definitions
│   ├── uploads/              # Local uploaded doctor profile images
│   ├── .env.example          # Environment variable template
│   ├── package.json          # Backend dependencies
│   └── server.js             # API entry point & health check
├── frontend/                 # Patient web portal (Port 5173)
│   ├── public/               # Static assets & doctor portraits
│   ├── src/                  # React components, pages, context
│   ├── .env.example          # Frontend environment template
│   ├── package.json          # Frontend dependencies
│   └── vite.config.js        # Vite config with strictPort: 5173
├── admin/                    # Unified Admin + Doctor portal (Port 5174)
│   ├── src/                  # React dashboard, doctor panel, context
│   ├── .env.example          # Admin environment template
│   ├── package.json          # Admin dependencies
│   └── vite.config.js        # Vite config with strictPort: 5174
├── scripts/                  # Test suites, address audits, image verifiers
│   ├── runTests.js           # 41 automated backend & security checks
│   ├── verifyImages.js       # Doctor image asset verification
│   ├── verifyAddresses.js    # Doctor clinic address audit verifier
│   ├── seedDoctors.js        # Doctor catalog seeder
│   └── killPorts.js          # Cross-platform port cleaner
├── .gitignore                # Git exclusions (protects .env & node_modules)
├── package.json              # Root orchestration (concurrently, kill-port)
├── start-all.bat             # 1-Click Windows 3-terminal launcher
└── README.md                 # Complete documentation
```

---

## Prerequisites

Before running Med.Help, ensure you have the following installed on your system:

| Tool | Minimum Version | Download Link | Verification Command |
| :--- | :--- | :--- | :--- |
| **Node.js** | `v18.0.0+` (LTS 20 or 22 recommended) | [nodejs.org](https://nodejs.org/) | `node -v` |
| **npm** | `v9.0.0+` (comes bundled with Node.js) | [nodejs.org](https://nodejs.org/) | `npm -v` |
| **Git** | `v2.20.0+` | [git-scm.com](https://git-scm.com/) | `git --version` |
| **VS Code** | Recommended Code Editor | [code.visualstudio.com](https://code.visualstudio.com/) | `code -v` |

### Optional Services
- **MongoDB Atlas**: **Optional**. If `MONGODB_URI` is not set or unreachable, Med.Help automatically launches an in-memory MongoDB server (`mongodb-memory-server`) locally without any configuration needed. In-memory data resets when the server restarts.
- **Cloudinary**: **Optional**. If Cloudinary credentials are omitted, image uploads are saved locally to `backend/uploads/` and served automatically.

---

## 1. Download the Project

### Option A: Using Git Clone (Recommended)
Open your terminal or command prompt and run:
```bash
git clone https://github.com/AmanKumar-0001/Med-help.git
cd Med-help
```

### Option B: Download ZIP
1. Navigate to `https://github.com/AmanKumar-0001/Med-help` in your browser.
2. Click the green **Code** button and select **Download ZIP**.
3. Extract the downloaded `.zip` file onto your machine.
4. Open your terminal, command prompt, or PowerShell in the extracted `Med-help` folder:
   - On Windows: Open the folder in File Explorer, type `cmd` or `powershell` in the address bar, and press **Enter**.
   - On macOS / Linux: Open Terminal and run `cd /path/to/extracted/Med-help`.

---

## 2. Install Dependencies

You can install all dependencies across the root, backend, frontend, and admin workspaces with a single command.

### Automated Install (Recommended)
From the project root folder:
```bash
npm install
npm run install-all
```

### Manual Install (Fallback)
If the combined script fails on your machine, install each application individually:
```bash
# Backend dependencies
cd backend
npm install
cd ..

# Frontend dependencies
cd frontend
npm install
cd ..

# Admin dependencies
cd admin
npm install
cd ..
```

---

## 3. Environment Configuration

The repository includes `.env.example` templates for the backend, patient frontend, and admin portal. You must create the corresponding `.env` files before running the project.

### Step 3.1: Copy Environment Templates

#### On Windows (PowerShell):
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
Copy-Item admin\.env.example admin\.env
```

#### On Windows (CMD):
```cmd
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
copy admin\.env.example admin\.env
```

#### On macOS / Linux:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp admin/.env.example admin/.env
```

---

### Step 3.2: Environment Variable Reference

#### Backend Configuration (`backend/.env`)

```env
PORT=4000
ADMIN_EMAIL=admin@medhelp.com
ADMIN_PASSWORD=admin12345
JWT_SECRET=super_secret_jwt_key_medhelp_2026_demo
CURRENCY=INR
PAYMENT_MODE=demo
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/medhelp
```

| Variable | Description | Default Beginner Value |
| :--- | :--- | :--- |
| `PORT` | API server port | `4000` |
| `ADMIN_EMAIL` | Administrator login email | `admin@medhelp.com` |
| `ADMIN_PASSWORD` | Administrator login password | `admin12345` (change before real use) |
| `JWT_SECRET` | Secret key for signing authentication tokens | `super_secret_jwt_key_medhelp_2026_demo` (change in production) |
| `CURRENCY` | Platform display currency code | `INR` |
| `PAYMENT_MODE` | Payment processing mode (`demo` enables mock checkout) | `demo` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `MONGODB_URI` | MongoDB connection string (falls back to memory DB) | `mongodb://localhost:27017/medhelp` |

#### Patient Frontend Configuration (`frontend/.env`)

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_ADMIN_URL=http://localhost:5174
```

| Variable | Description | Value |
| :--- | :--- | :--- |
| `VITE_BACKEND_URL` | Express API server URL | `http://localhost:4000` |
| `VITE_ADMIN_URL` | Admin & Doctor portal URL | `http://localhost:5174` |

#### Admin Portal Configuration (`admin/.env`)

```env
VITE_BACKEND_URL=http://localhost:4000
```

| Variable | Description | Value |
| :--- | :--- | :--- |
| `VITE_BACKEND_URL` | Express API server URL | `http://localhost:4000` |

---

### Optional: Setting Up MongoDB Atlas & Cloudinary

#### Free Cloud MongoDB Atlas (Optional)
If you prefer a persistent cloud database rather than the automatic local in-memory fallback:
1. Register for a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free **M0 Shared Cluster**.
3. Under **Database Access**, create a database user and password.
4. Under **Network Access**, add IP `0.0.0.0/0` (Allow access from anywhere).
5. Click **Connect** -> **Connect your application** (Driver: Node.js) and copy the URI.
6. Replace `MONGODB_URI` in `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/medhelp?retryWrites=true&w=majority
   ```

#### Cloudinary Cloud Storage (Optional)
If you wish to store doctor portrait uploads in the cloud rather than local storage:
1. Register for a free account at [cloudinary.com](https://cloudinary.com/).
2. In your Cloudinary Dashboard, locate your **Cloud Name**, **API Key**, and **API Secret**.
3. Append these variables to `backend/.env`:
   ```env
   CLOUDINARY_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_SECRET_KEY=your_api_secret
   ```

---

## 4. Doctor Data & Photos

Med.Help includes 15 real, publicly listed Indian doctors with verified names, medical specialities, and verified clinic/hospital addresses:
- **Seed Data Source**: Sourced in `backend/data/doctors.json`.
- **Automatic Catalog Seeding**: On the initial server launch, if the database collection is empty, the database automatically seeds all 15 doctors into the database catalog.
- **Photo Storage**:
  - Seed doctor images are located in `frontend/public/doctors/` and served locally.
  - Dynamically uploaded doctor photos from the Admin panel are saved in `backend/uploads/` and served under `http://localhost:4000/uploads/`.
- **Adding or Replacing a Doctor Photo**:
  1. To replace an existing doctor's photo, save the new JPEG/PNG image with the corresponding file name in `frontend/public/doctors/` (or upload via the Admin portal).
  2. To add a new doctor, log into the Admin portal (`http://localhost:5174`), navigate to **Add Doctor**, fill in the credentials, address, and upload a portrait file under 2 MB.

---

## 5. Run the Application

### Option A: Unified One-Command Runner (Cross-Platform)

From the project root directory, run:
```bash
npm run dev
```

*What this does:*
1. Automatically calls `kill-port` to free ports `4000`, `5173`, `5174`, and `5175`.
2. Concurrently launches the Express API (`[API]`), Patient Site (`[SITE]`), and Admin Portal (`[ADMIN]`) with color-coded labels in a single terminal.
3. Press **Ctrl + C** once to stop all three servers cleanly.

---

### Option B: Windows 1-Click Batch Launcher

On Windows, double-click `start-all.bat` in File Explorer, or run:
```cmd
start-all.bat
```
*This frees busy ports and opens three dedicated terminal windows, one for each application.*

---

### Option C: Manual Three-Terminal Launch

If you prefer separate terminal windows:

#### Terminal 1: Backend API (Port 4000)
```bash
cd backend
npm run server
```

#### Terminal 2: Patient Site (Port 5173)
```bash
cd frontend
npm run dev
```

#### Terminal 3: Admin & Doctor Portal (Port 5174)
```bash
cd admin
npm run dev
```

---

### Application URLs

| Application | URL | Description |
| :--- | :--- | :--- |
| **Backend API Health** | [http://localhost:4000/api/health](http://localhost:4000/api/health) | API health check returning `{ "ok": true }` |
| **Patient Web Portal** | [http://localhost:5173](http://localhost:5173) | Patient discovery, appointment booking & profile |
| **Admin & Doctor Portal** | [http://localhost:5174](http://localhost:5174) | Administrator and doctor management panel |

---

## 6. Using the Application

### Default Login Credentials

#### Administrator Account
- **Portal URL**: [http://localhost:5174](http://localhost:5174)
- **Role Selector**: Admin
- **Email**: `admin@medhelp.com`
- **Password**: `admin12345`

#### Sample Seeded Doctor Accounts
All seeded doctors share the default development password: `doctor123`

| Doctor Name | Speciality | Doctor Email | Default Password |
| :--- | :--- | :--- | :--- |
| **Dr. Sandeep Budhiraja** | General physician | `sandeep.budhiraja@medhelpdemo.com` | `doctor123` |
| **Dr. Monica Mahajan** | General physician | `monica.mahajan@medhelpdemo.com` | `doctor123` |
| **Dr. Alka Kriplani** | Gynecologist | `alka.kriplani@medhelpdemo.com` | `doctor123` |
| **Dr. Rashmi Shetty** | Dermatologist | `rashmi.shetty@medhelpdemo.com` | `doctor123` |
| **Dr. Anupam Sibal** | Pediatricians | `anupam.sibal@medhelpdemo.com` | `doctor123` |
| **Dr. Kameshwar Prasad** | Neurologist | `kameshwar.prasad@medhelpdemo.com` | `doctor123` |
| **Dr. Randhir Sud** | Gastroenterologist | `randhir.sud@medhelpdemo.com` | `doctor123` |

---

### End-to-End User Workflows

#### Patient Registration & Discovery Flow
1. Open [http://localhost:5173](http://localhost:5173) in your browser.
2. Click **Create account** in the upper right navigation bar.
3. Select the **Sign Up** mode, enter your name, email, and password (minimum 8 characters), and submit.
4. You are automatically signed in and redirected to the home catalog.
5. Browse doctors by speciality (General physician, Gynecologist, Dermatologist, Pediatricians, Neurologist, Gastroenterologist).

#### Booking with Inline Map & Real Clinic Address
1. Click on any doctor card to open their appointment scheduling page.
2. Under the doctor details, view the **Clinic / Hospital Address** displaying the verified facility location and pincode.
3. Directly beneath the address, view the responsive **Inline Google Map**.
4. Use the **Copy address** button to copy the clinic address to your clipboard, or **Open in Google Maps** for turn-by-turn navigation.
5. Select a future date and time slot, then click **Book an appointment**.

#### Demo Payment Flow
1. Open **My Appointments** from the patient navigation dropdown.
2. Locate your booked appointment and click **Pay Online**.
3. A simulated modal appears indicating **"Demo Mode Active"**.
4. Click **Complete Payment** to confirm the booking without real charges. The status immediately updates to **Paid**.

---

## 7. Running Automated Tests & Audits

Med.Help includes comprehensive automated test runners that verify security controls, role-based access, concurrency, image files, and doctor addresses.

### Run All Backend & Security Checks (41 Scenarios)
From the project root:
```bash
npm test
```
*Tests cover: patient registration, password hashing verification, admin login, doctor authentication, atomic slot booking, 409 double-booking rejection, slot release on cancellation, demo payment restrictions, and role isolation.*

**Expected Output:**
```text
========================================================================
Summary: Total Tests: 41 | PASSED: 41 | FAILED: 0
========================================================================
✅ ALL TEST SCENARIOS PASSED: Full system security, concurrency, RBAC & business logic verified.
```

### Run Doctor Image Asset Audit
Verifies that all 15 doctor portrait assets exist, have valid dimensions, and are under quality guidelines:
```bash
npm run verify:images
```
**Expected Output:**
```text
Summary: Total: 15 | Passed: 15 | Failed: 0
✅ Verification PASSED: All 15 doctor portrait assets comply with quality requirements.
```

### Run Doctor Clinic Address Audit
Verifies that every doctor in `backend/data/doctors.json` contains a verified hospital/clinic address, valid Indian pincode, search query, and public source URL:
```bash
npm run verify:addresses
```
**Expected Output:**
```text
Summary: Total Doctors: 15 | Passed: 15 | Failed: 0
✅ Verification PASSED: All 15 doctors have non-empty, fully verified addresses, map queries, and source URLs.
```

---

## 8. Troubleshooting Guide

| Issue | Likely Cause | Solution |
| :--- | :--- | :--- |
| **Port 5173 / 5174 / 4000 already in use** | A previous Node or Vite server is still running. | Run `npm run free-ports` from the root directory. On Windows: `npx kill-port --port 4000,5173,5174,5175`. On macOS/Linux: `lsof -ti :4000,:5173,:5174 | xargs kill -9`. |
| **"Network Error" on signup / login** | Backend API is not running or frontend points to the wrong URL. | 1. Ensure backend is running on `http://localhost:4000`.<br>2. Check `frontend/.env` has `VITE_BACKEND_URL=http://localhost:4000`.<br>3. Restart the dev server after making `.env` edits. |
| **Redirected to Home on "Create account"** | Stale or invalid JWT token lingering in browser storage. | Open Browser DevTools (F12) -> **Application** -> **Local Storage** -> `http://localhost:5173` -> Delete key `userToken`. Refresh the page. |
| **Admin panel opens without asking for login** | Stale `aToken` or `dToken` in Admin Local Storage. | In DevTools (F12) on `http://localhost:5174`, clear `aToken` and `dToken` under Local Storage, then refresh. |
| **MongoDB connection ECONNREFUSED** | Local MongoDB daemon is not running on port 27017. | No action needed. Med.Help automatically starts an in-memory database fallback (`mongodb-memory-server`) without crashing. |
| **`Cannot find module` error** | Missing npm packages after downloading the repo. | Run `npm run install-all` from the root directory, or `npm install` inside each subdirectory. |
| **`secretOrPrivateKey must have a value`** | `JWT_SECRET` is missing in `backend/.env`. | Open `backend/.env` and ensure `JWT_SECRET=super_secret_jwt_key_medhelp_2026_demo` is defined, then restart the backend. |
| **Inline Google Map not rendering** | No internet connection or blocked iframe permissions. | Google Maps embed requires an active internet connection. If blocked by browser ad-blockers, use the fallback **Open in Google Maps** button directly below the map. |
| **Doctor photo appears broken or missing** | Image file missing from `frontend/public/doctors/`. | Run `npm run verify:images` to check the asset integrity. Ensure the filename matches `image` in `backend/data/doctors.json`. |
| **Changes in `.env` not taking effect** | Vite and Node cache environment variables on startup. | You must restart the dev servers (press **Ctrl + C** and run `npm run dev` again) whenever modifying any `.env` file. |

---

## 9. Production & Security Considerations

- **Demo Payment Gate**: When `NODE_ENV=production`, the demo payment endpoint (`POST /api/user/demo-payment`) is strictly blocked and returns `HTTP 403 Forbidden`. Connect a licensed payment gateway (e.g. Razorpay, Stripe) for production deployments.
- **Credential Rotation**: Before deploying to a live host, update `ADMIN_PASSWORD` in `backend/.env` with a strong administrative password.
- **JWT Secret**: Replace `JWT_SECRET` with an unpredictable, cryptographically random string (e.g., generated with `openssl rand -hex 32`).
- **CORS Allowlist**: Update `allowedOrigins` in `backend/server.js` to include your production client domain.

---

## 10. License & Disclaimer

Med.Help is released under the **MIT License**.

This project is created strictly for educational, demonstration, and portfolio purposes. Doctor profiles, names, and facility addresses reflect real public clinical directory information, while consultation fees and real-time appointment availability are mock demonstration data.
