# Student Management System

A full-stack student directory built with React, Vite, Tailwind CSS, Express, and MongoDB. User accounts can view and search student records; administrators can create, edit, and delete records.

## Week 3 Task 03 coverage

| Requirement | Implementation |
| --- | --- |
| Login, registration, and logout | Account registration and login use JWT authentication; signing out clears the local session. |
| Student management | Admins can add, edit, delete, search, and view student details; authenticated users can view and search. |
| Dashboard | Statistics cards, recent registrations, and student search are available on the dashboard. |
| Persistent database | Users and student records are stored in MongoDB. |
| UI requirements | Responsive layouts, client/server form validation, and loading indicators are implemented. |
| Bonus features | Student list pagination and admin/user role-based access are implemented. |

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB Community Server running locally (no database username or password is needed for this local setup)

## Setup

### Run from a fresh clone (Windows PowerShell)

Install Node.js 20.19 or newer, Git, and MongoDB Community Server, then clone the project and create local environment files:

```powershell
git clone https://github.com/Alam532/student-management.git
Set-Location student-management
if (-not (Test-Path .\server\.env)) { Copy-Item .\server\.env.example .\server\.env }
if (-not (Test-Path .\client\.env)) { Copy-Item .\client\.env.example .\client\.env }
```

Edit `server/.env` and set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 8 characters. Generate a private JWT secret locally with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put the generated value in `JWT_SECRET`. There is intentionally no shared admin password in the repository. Both `.env` files are ignored by Git; keep passwords and generated secrets there, never in the README or a commit. Then continue with the setup steps below to install dependencies, seed the administrator, and start the API and frontend.

### 1. Configure the API

In PowerShell:

```powershell
cd server
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `server/.env` and set:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `5000` |
| `MONGO_URI` | Local MongoDB connection string; defaults to `mongodb://localhost:27017/student_management` |
| `JWT_SECRET` | Random secret of at least 32 characters |
| `JWT_EXPIRES_IN` | JWT lifetime; defaults to `7d` |
| `CLIENT_URL` | Allowed frontend origins; local development allows both `localhost:5173` and `127.0.0.1:5173` |
| `ADMIN_NAME` | Name for the seeded administrator |
| `ADMIN_EMAIL` | Email for the seeded administrator |
| `ADMIN_PASSWORD` | Password for the seeded administrator; at least 8 characters |

Start MongoDB before the API. On Windows, check its service in PowerShell:

```powershell
Get-Service MongoDB
```

If it is stopped, start PowerShell as Administrator and run:

```powershell
Start-Service MongoDB
```

For local development, the API connects to `mongodb://localhost:27017/student_management`. This URI has no username or password because local MongoDB authentication is not enabled; MongoDB creates the database when the app first writes data. If your MongoDB installation requires authentication, use its connection string in `server/.env` instead. The local `.env` is ignored by Git; never commit it.

Install dependencies and seed the admin account:

```powershell
npm install
npm run seed
npm run seed:students
```

`npm run seed:students` adds ten fictional demo records and is safe to rerun; it skips records already seeded.

Start the API in development mode:

```powershell
npm run dev
```

The API listens on `http://localhost:5000`. Check application and database readiness at `http://localhost:5000/api/health`; a healthy response includes `"database": "connected"`.

### 2. Configure the frontend

Open a second PowerShell terminal:

```powershell
cd client
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

The Vite application is available at `http://localhost:5173`. The client environment file should contain:

```env
VITE_API_URL=http://localhost:5000/api
```

`VITE_API_URL` is public client configuration, not a secret. The `VITE_` prefix means its value is included in the browser app. Do not put database credentials, JWT secrets, admin passwords, or other private values in `client/.env`.

### Open the development app on another device on the same network

To let another device use the app running on this computer, connect both devices to the same trusted Wi-Fi/LAN and use this computer's LAN IPv4 address (find it with `ipconfig`). In the examples below, replace `192.168.1.25` with that address.

1. In `server/.env`, add the frontend's LAN origin to `CLIENT_URL` (keep the local origins if you still use them):

   ```env
   CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173,http://192.168.1.25:5173
   ```

2. In `client/.env`, point the browser app to the API on this computer:

   ```env
   VITE_API_URL=http://192.168.1.25:5000/api
   ```

   This is the same `VITE_API_URL` setting as the local example above, with the host computer's LAN IP instead of `localhost`. Restart the Vite server after changing it.

3. Start the API as usual from `server` with `npm run dev`. From `client`, start Vite so other devices can reach it:

   ```powershell
   npm run dev -- --host 0.0.0.0
   ```

4. If Windows Firewall prompts you, allow Node.js on **Private networks**. On the other device, open `http://192.168.1.25:5173`. The API health check should also load at `http://192.168.1.25:5000/api/health`.

MongoDB stays on the host computer; keep `MONGO_URI` pointed to its local MongoDB instance and do not expose the MongoDB port. This LAN setup is for development on a trusted network, not public internet hosting. For a different person to run their own copy, follow the normal setup above on their computer and create their local `.env` files from the checked-in `.env.example` files.

### 3. Sign in

- **Administrator:** set a unique `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` before running `npm run seed`, then use those values to sign in. The seed script has no shared default credentials.
- **Standard user:** create an account from the registration page. Public registration always assigns the `user` role. Role selection is intentionally not exposed in the UI.

If the seed email already belongs to a standard user, choose a different, unused `ADMIN_EMAIL` and run the seed script again. The seed script will not silently promote an existing user account.

## Roles

| Role | Permissions |
| --- | --- |
| `user` | View and search student records |
| `admin` | View, search, add, edit, and delete student records |

The client hides management actions from standard users. The API independently enforces admin-only writes, so hiding a button does not grant permissions.

## API

All endpoints return JSON. Successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "message": "...", "errors": [...] }` when field details are available. Protected endpoints require `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public; creates a `user` |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Authenticated |

### Students

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/students?page=1&limit=10&search=&sort=-createdAt` | Authenticated |
| `GET` | `/api/students/stats` | Authenticated |
| `GET` | `/api/students/:id` | Authenticated |
| `POST` | `/api/students` | Admin |
| `PUT` | `/api/students/:id` | Admin |
| `DELETE` | `/api/students/:id` | Admin |

`search` matches student name, roll number, email, and course. `limit` is between 1 and 100. Supported `sort` values are `createdAt`, `-createdAt`, `name`, `-name`, `rollNumber`, `-rollNumber`, `course`, and `-course`. The list response includes `students` and `pagination` (`page`, `limit`, `total`, `totalPages`). The statistics response includes total, active, new-this-week, and distinct-course counts, plus the five most recent registrations.

Student records include name, unique roll number and email, phone, gender, date of birth, course, semester, address, active/inactive status, creator, and timestamps.

## Verification checklist

- [ ] `GET /api/health` reports the database as connected.
- [ ] Register a standard user and verify sign-in persists after refreshing.
- [ ] Confirm a standard user can view/search students but cannot create, edit, or delete them.
- [ ] Seed and sign in as an admin; verify all student management actions.
- [ ] Create a student, open its details, edit it, and delete it after confirming.
- [ ] Check duplicate roll number/email, malformed email/phone, missing fields, and invalid semester errors.
- [ ] Search by name, roll number, email, and course; check debounce behavior.
- [ ] Change sort order, page, and rows per page; verify results update.
- [ ] Check empty results, API/database errors, loading states, and mobile layout.

Build the client for production with `cd client; npm run build`. Start the API with `cd server; npm start`.

## Security notes

- Keep both `.env` files out of version control. The server and client folders include `.gitignore` rules for local environment files.
- Use a unique, randomly generated `JWT_SECRET`, a strong administrator password, HTTPS, and a production-specific `CLIENT_URL`.
- Keep MongoDB bound to trusted local interfaces and use a secured database configuration for any deployment.
- React Router v6 is retained to match the requested stack. The current dependency audit reports advisories for v6; review the framework version before exposing the application publicly.
