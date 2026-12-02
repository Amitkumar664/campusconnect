# CampusConnect – College Event, Digital Ticketing & Campus Analytics Platform

> **A centralized, full-stack collegiate event orchestration, QR digital ticketing, team hub, and AI-assisted campus analytics platform built on the MERN stack + Python scikit-learn.** Designed for higher education institutions to manage cultural festivals, hackathons, sports tournaments, virtual webinars, concurrency-safe digital passes, door verification, and real-time administrative intelligence.

---

## 🌟 Key Functional Pillars

### 1. 🎟️ College Event Discovery & Concurrency-Safe Digital Ticketing
- **Multi-Category Event Catalog**: Browse and register for Technical, Cultural, Workshop, Seminar, Guest Lecture, Competition, Festival, Hackathon, and Sports events.
- **Concurrency-Safe Registration**: Atomic capacity checks prevent overbooking during high-traffic campus registrations, with duplicate-registration protection per student.
- **QR-Coded Digital Passes**: Automatically generates unique booking IDs, ticket codes, and scannable QR passes (`qrcode`) accessible in **My Digital Tickets** (`/student/my-tickets`) and **My Bookings** (`/student/my-bookings`).

### 2. 🏆 Dedicated Student Hubs (`/student/*`)
- **Student Dashboard (`/student/dashboard`)**: Personalized overview of upcoming digital passes, active hackathons, sports tournaments and other activities.
- **Event Browse (`/student/events`)**: Search, filter, register, and manage upcoming campus events.
- **Hackathon Hub (`/student/hackathons`)**: Create or join hackathon teams using team invite codes and submit hackathon projects.
- **Sports Hub (`/student/sports`)**: Register for inter-college sports tournaments and manage team rosters.
- **Virtual Events (`/student/virtual`)**: Discover and join online webinars, workshops, and virtual sessions.

### 3. 📊 Admin Suite, Door Verification & Predictive Analytics (`/admin/*`)
- **AI & Business Analytics Dashboard (`/admin/analytics`)**:
  - Real-time MongoDB aggregation pipelines calculating live KPIs (`totalStudents`, `totalEvents`, `totalBookings`, `totalCheckedIn`, `checkInRate`, `overallUtilization`, `upcomingEvents`, `completedEvents`, `soldOutEvents`, `activeHackathons`, `liveSports`, `totalTeams`).
  - Interactive **Recharts** visualizations (`AreaChart`, `BarChart`, `PieChart`) for monthly/daily trends and category capacity saturation.
  - **Predictive Turnout Forecasting**: Executes `server/ml/predict_registrations.py` using `scikit-learn` (`Ridge` / `RandomForestRegressor` with statistical regression fallback) to forecast expected turnout and demand levels for upcoming events.
  - **AI Operational Insights & CSV Export**: Plain-English insights derived from database activity plus one-click CSV export (`/api/analytics/export/bookings`).
- **Event, Hackathon & Sports Management (`/admin/events`, `/admin/hackathons`, `/admin/sports`)**: Create, edit, delete events and inspect event attendee rosters.
- **Door Check-In Verification (`/admin/ticket-verification`)**: Verify attendee ticket codes, undo check-ins, and monitor live event door lists.
- **Master Bookings (`/admin/bookings`)**: Centralized oversight of all student reservations and cancellations.
- **User & Student Directory (`/admin/users`)**: Search/filter accounts by role (`student`, `admin`), provision new accounts, update user details, and activate/deactivate accounts.
- **Broadcasts & Notices (`/admin/notifications`)**: Dispatch campus-wide or role-targeted notifications.

### 4. 🔐 Authentication, Role-Based Access Control & Notifications
- **Strict Dual-Role Model**: Supports **`student`** and **`admin`** roles protected by JWT (`sessionStorage`-scoped) authentication, `bcryptjs` password hashing, and route guards (`ProtectedRoute`).
- **Landing Showcase (`/`)**: Dark cyber concert event discovery page featuring live search, category pills, custom date filters (`All Dates`, `Today`, `This Weekend`, `Next 7 Days`, `This Month`), ticket pass filters (`All Tickets`, `Free Student Passes`, `Paid Events`), and direct portal routing.
- **Role-Aware Sign In & Sign Up (`/login`, `/register`)**: Login via Email or Roll No/Employee ID with Admin/Faculty portal toggle, plus registration with custom branch selection, 10-digit Roll No validation (Students), and 6-digit Admin Allotted ID verification (Admins).
- **Profile & Photo Settings (`/profile`)**: Students can upload, change, or remove their profile photo while academic identity details remain Admin-managed; Admins can edit full profile and directory records.
- **In-App Notification Center**: Header dropdown with unread badge count, individual read markers, and "mark all read" support.

---

## 🔑 Demo Institutional Credentials

Seeded via `server/utils/seeder.js`:

| Role | Email Address | Password | ID | Department |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin@campusconnect.edu` | `Admin@123` | `ADM-2026-001` | Central Student Affairs & Administration |
| **Student 1** | `aarav.student@campusconnect.edu` | `Student@123` | `STU-2023-CS-042` | Computer Science & Engineering |
| **Student 2** | `riya.student@campusconnect.edu` | `Student@123` | `STU-2023-IT-018` | Information Technology |
| **Student 3** | `kunal.student@campusconnect.edu` | `Student@123` | `STU-2024-ME-055` | Mechanical Engineering |
| **Student 4** | `sneha.student@campusconnect.edu` | `Student@123` | `STU-2023-EC-089` | Electronics & Communication |

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 3, Framer Motion, Lucide React, Recharts 3, React Router DOM v7, Axios, Canvas Confetti.
- **Backend**: Node.js, Express 5, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `qrcode`, Morgan, CORS, `dotenv`.
- **Database**: MongoDB with Mongoose ODM 9 (`User`, `Event`, `Booking`, `Team`, `Notification`).
- **ML Forecasting**: Python 3 (`numpy`, `scikit-learn` with deterministic statistical regression fallback).

---

## 📁 Project Structure

```text
CampusConnect/
├── client/                         # React + Vite frontend
│   ├── public/                     # Logos & static assets
│   └── src/
│       ├── components/             # Layout (Navbar, Sidebar, DashboardLayout, NotificationDropdown) & common UI
│       ├── context/                # AuthContext & NotificationContext
│       ├── pages/
│       │   ├── Landing.jsx         # Public landing showcase
│       │   ├── auth/               # Login, Register, Profile
│       │   ├── student/            # StudentDashboard, EventBrowse, HackathonHub, SportsHub, VirtualEvents, MyBookings, MyTickets
│       │   └── admin/              # AnalyticsDashboard, AdminDashboard, EventManagement, HackathonManagement, SportsManagement, TicketVerification, MasterBookings, UserManagement, NotificationManagement
│       ├── routes/                 # AppRoutes & ProtectedRoute
│       └── services/               # Axios API client (api.js)
└── server/                         # Node.js + Express backend
    ├── config/                     # MongoDB connection (db.js)
    ├── controllers/                # auth, user, event, booking, ticket, team, analytics, notification
    ├── middleware/                 # JWT protect, role authorize, error handling
    ├── ml/                         # predict_registrations.py (scikit-learn turnout forecasting)
    ├── models/                     # User, Event, Booking, Team, Notification
    ├── routes/                     # REST API route definitions
    ├── utils/                      # Database seeder (seeder.js) & helpers
    └── server.js                   # Express server entry point (port 5000)
```

---

## 🚀 Quickstart & Installation

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas URI)
- [Python 3](https://www.python.org/) *(optional, for `scikit-learn` prediction script; backend automatically falls back to statistical regression if Python/sklearn is unavailable)*

### 2. Configure & Start Backend
Create `server/.env` based on `server/.env.example` (configuring `PORT=5000`, `MONGO_URI`, and `JWT_SECRET`), then run:

```bash
cd server
npm install
npm run seed      # Seeds admin, students, events, teams, bookings, QR passes & notifications
npm run view-data # Inspects MongoDB collections (users, events, bookings) in terminal
npm run dev       # Starts backend API with file watching on http://localhost:5000
# or: npm start   # Starts backend API via node server.js
```

### 3. Start Frontend Client
```bash
cd client
npm install
npm run dev      # Starts Vite dev server on http://localhost:5173
```

Additional client scripts:
- `npm run build` — Builds production bundle into `client/dist/`
- `npm run lint` — Runs `oxlint`

### 4. Access the Platform
- **Web App**: `http://localhost:5173`
- **Health Check**: `http://localhost:5000/api/health`

---

## 📡 REST API Reference

| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server status and service metadata |
| `POST` | `/api/auth/register` | Public | Register a new account & issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile |
| `PUT` | `/api/auth/profile` | Protected | Update user profile details |
| `PUT` | `/api/auth/change-password` | Protected | Change account password |
| `GET` | `/api/events` | Public / Optional Auth | List events with optional registration status |
| `GET` | `/api/events/:id` | Public / Optional Auth | Get single event details |
| `GET` | `/api/events/my/registrations` | Protected | Fetch current user's registered events |
| `POST` | `/api/events/:id/register` | Protected | Concurrency-safe event registration |
| `DELETE` | `/api/events/:id/register` | Protected | Cancel event registration |
| `POST` | `/api/events` | Admin | Create new event |
| `PUT` | `/api/events/:id` | Admin | Update existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete event |
| `GET` | `/api/events/:id/attendees` | Admin | List attendees for an event |
| `GET` | `/api/bookings/my` | Protected | Get student's personal bookings & digital passes |
| `GET` | `/api/bookings` | Admin | Get all bookings across campus |
| `PUT` | `/api/bookings/:id/cancel` | Protected | Cancel a booking and release capacity |
| `POST` | `/api/tickets/verify` | Admin | Verify QR / ticket code at event entrance |
| `POST` | `/api/tickets/:id/undo-checkin` | Admin | Revert ticket check-in status |
| `GET` | `/api/tickets/door-list/:eventId` | Admin | Fetch live door list for an event |
| `POST` | `/api/teams` | Protected | Create hackathon or sports team |
| `POST` | `/api/teams/join` | Protected | Join an existing team via invite code |
| `GET` | `/api/teams/my` | Protected | List teams joined/led by current user |
| `POST` | `/api/teams/:id/submit` | Protected | Submit hackathon project details |
| `GET` | `/api/teams/event/:eventId` | Protected | View teams registered for an event |
| `GET` | `/api/analytics/overview` | Admin | Real-time KPI summary aggregations |
| `GET` | `/api/analytics/trends` | Admin | Monthly & daily registration trends |
| `GET` | `/api/analytics/popularity` | Admin | Category breakdown & top events by fill rate |
| `GET` | `/api/analytics/predictions` | Admin | ML / regression turnout predictions for upcoming events |
| `GET` | `/api/analytics/insights` | Admin | Automated plain-English analytical insights |
| `GET` | `/api/analytics/export/:type` | Admin | Download CSV export (`bookings`) |
| `GET` | `/api/users` | Admin | Search and filter all accounts |
| `POST` | `/api/users` | Admin | Provision a new Student or Admin account |
| `GET` | `/api/users/:id` | Admin | Get single user details |
| `PUT` | `/api/users/:id` | Admin | Update user account details |
| `PUT` | `/api/users/:id/status` | Admin | Activate or deactivate a user account |
| `GET` | `/api/notifications` | Protected | Fetch user notifications |
| `PUT` | `/api/notifications/:id/read` | Protected | Mark single notification as read |
| `PUT` | `/api/notifications/read-all` | Protected | Mark all notifications as read |
| `POST` | `/api/notifications/broadcast` | Admin | Broadcast notification to campus users |

---

## 🏆 Demonstration Checklist

- [x] **Authentication & RBAC**: Student and Admin roles with JWT + `bcryptjs` password hashing and session isolation.
- [x] **Event Discovery & Search**: Dark cyber landing showcase with keyword search, custom date filters, and ticket pass filters.
- [x] **Profile & Admin Controls**: Student photo-only profile customization with Admin-managed identity details via User Directory.
- [x] **Event Ticketing & QR Passes**: Capacity-safe booking, duplicate prevention, and QR pass generation.
- [x] **Hackathon & Sports Hubs**: Team creation, invite codes, roster tracking, and project submissions.
- [x] **Door Check-In Desk**: Admin QR/ticket verification, undo check-in, and live door list filtering.
- [x] **Real-Time Analytics & ML Forecasting**: MongoDB aggregation pipelines, Recharts graphs, and Python `scikit-learn` predictions with statistical fallback.
- [x] **CSV Export & Notifications**: Bookings CSV download and real-time in-app notification center.
