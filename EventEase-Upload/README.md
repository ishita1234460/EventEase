# EventEase — Full-Stack College Event Discovery & Management Platform

**EventEase** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built for **college campus event discovery, digital seat reservation, QR-coded pass generation, interactive event calendar scheduling, and administrative analytics**.

Developed under the **Web Development - II (CA222B)** MCA curriculum at **KIET Group of Institutions (Autonomous, Affiliated to Dr. A.P.J. Abdul Kalam Technical University, Lucknow)**.

---

## Key Features

### Public Campus Discovery & Engagement
- **Vibrant Hero Showcase (`/`):** Gradient landing banner (*"Discover Events. Create Memories. Be Extraordinary."*), animated live backend statistics (**Total Events**, **Active Students**, **Registrations**), Upcoming Highlights strip, and Campus Spotlight cards.
- **Explore Events Directory (`/events`):** Real-time search across event titles, clubs, descriptions, and college venues; 8 category filter pills (`Technology`, `Hackathon`, `Cultural`, `Sports`, `Photography`, `Entrepreneurship`, `Dance`, `Art & Design`); and dynamic sorting (`Upcoming`, `Popular`, `Newest`).
- **Authentic College Venue Mapping:** Events reference realistic campus locations including **Apple Lab & Innovation Hall (Block B)**, **MCA Lab & Room E-101**, **Seminar Hall E-102**, **Design Studio (Room E-104)**, **Main College Auditorium**, and **College Sports Ground**.
- **Event Details (`/events/:id`):** Full hero banner, multi-paragraph overview, participant highlights, session schedule timeline, organizer contacts, and live seat occupancy progress bar.
- **About & Campus Contact Form:** Integrated inquiry submission backed by MongoDB (`ContactMessage`) with validation and admin resolution tracking.

### Student Hub (`/dashboard`)
- **Role-Protected Workspace:** Powered by `AuthContext` + JWT Bearer authentication.
- **Royal Blue Sidebar & KPI Banner:** Quick counters for **Active Passes**, **Confirmed**, **Pending**, and **Event History**.
- **Capacity-Aware Booking & Auto-Waitlist:** Prevents duplicate active registrations, assigns **Confirmed** or **Waitlisted** status automatically based on remaining capacity, and restores seats on cancellation.
- **Deterministic SVG Digital QR Pass:** Printable official EventEase pass (`DigitalPassModal.jsx`) featuring a deterministic `11×11` SVG QR graphic derived from each registration's unique `EE-XXXX-XXXX` ticket code.
- **Interactive Campus Event Calendar:** Monthly grid (`MiniCalendarWidget.jsx`) highlighting scheduled event dates with click-to-preview and one-click registration actions.
- **Profile Management:** Edit department, academic year, phone number, and biography inline.

### Admin Control Console (`/admin`)
- **Live Analytics & Visualization:** Real-time KPI metric cards, category occupancy progress bars, **Recharts** `BarChart` attendance analytics, and `PieChart` ticket status mix breakdown.
- **Calendar-Driven Event Scheduling:** Click any calendar date to launch the Create Event modal pre-filled with that date and suggested college venues.
- **Event CRUD & Cascading Cleanup:** Create, edit, and delete campus events seamlessly.
- **Registration Status Moderation:** Filter attendees and update booking statuses across `Confirmed`, `Pending`, `Waitlisted`, `Attended`, and `Cancelled`.
- **CSV Export & Contact Inbox:** Export event attendance summaries as `.csv` and triage campus contact inquiries (`New` -> `Reviewed` -> `Resolved`).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (`18.3.1`), Vite (`6.0.11`), React Router DOM (`6.29.0`), Bootstrap 5 (`5.3.3`), Bootstrap Icons (`1.11.3`), Axios (`1.7.9`), Recharts (`2.15.0`) |
| **Backend** | Node.js, Express.js (`4.21.2`), CORS, dotenv |
| **Database** | MongoDB + Mongoose ODM (`8.10.1`), `mongodb-memory-server` (`10.1.4`) automatic local fallback |
| **Authentication & Security** | `jsonwebtoken` (`9.0.2`), `bcryptjs` (`2.4.3`, 10 salt rounds), Role-Based Access Control (`protect` & `adminOnly`) |

---

## Project Structure

```text
eventease/
├── .vscode/
│   └── tasks.json                  # One-click VS Code full-stack launch task (Ctrl+Shift+B)
├── client/                         # React + Vite SPA
│   ├── public/images/              # Curated campus event artwork & illustrations
│   └── src/
│       ├── components/             # Navbar, Footer, EventCard, RegistrationModal, DigitalPassModal, MiniCalendarWidget
│       ├── context/                # AuthContext (JWT session & user profile state)
│       ├── pages/                  # HomePage, ExploreEventsPage, EventDetailsPage, AuthPage, StudentDashboardPage, AdminDashboardPage
│       ├── services/api.js         # Configured Axios instance with JWT & 401 interceptors
│       └── styles/theme.css        # Royal Blue, Electric Purple & Glassmorphism styling
├── server/                         # Node.js + Express REST API
│   ├── .env.example                # Environment template
│   └── src/
│       ├── config/db.js            # MongoDB connector with automatic MongoMemoryServer fallback
│       ├── controllers/            # authController, eventController, registrationController, contactController
│       ├── middleware/             # authMiddleware (protect & adminOnly guards)
│       ├── models/                 # User, Event, Registration, ContactMessage
│       ├── routes/                 # Modular Express REST routers
│       ├── seed/seedData.js        # Idempotent campus events, demo accounts & registrations seeder
│       └── server.js               # Express entry point
├── package.json                    # Root monorepo helper scripts
└── README.md
```

---

## Quick Setup & Running Locally

### 1. Clone the Repository
```bash
git clone https://github.com/ishita1234460/EventEase.git
cd EventEase
```

### 2. Install Dependencies
```bash
npm run setup
```
*(Alternatively, run `npm install` inside both `server/` and `client/`.)*

### 3. Configure Environment Variables (Optional)
Create `server/.env` from `server/.env.example` if overriding defaults:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventease
JWT_SECRET=your_super_secret_jwt_key
USE_MEMORY_DB_FALLBACK=true
```
> **Zero-Config Fallback:** If no local MongoDB daemon is running on port `27017` and `USE_MEMORY_DB_FALLBACK=true`, EventEase automatically boots an isolated in-memory MongoDB server and seeds 9 realistic campus events, demo accounts, and sample registrations.

### 4. Start Both Backend & Frontend
- **Using VS Code Task:** Press `Ctrl + Shift + B` to launch both servers in split terminals.
- **Or Run Manually:**
  - Terminal 1 (Backend API — `http://localhost:5000`):
    ```bash
    cd server
    npm run dev
    ```
  - Terminal 2 (React Frontend — `http://localhost:5173`):
    ```bash
    cd client
    npm run dev
    ```

Open **`http://localhost:5173`** in your browser.

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `alex@eventease.edu` | `Password123!` |
| **Admin** | `admin@eventease.edu` | `Password123!` |

---

## REST API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health status & server timestamp |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate credentials & receive JWT |
| `GET / PUT` | `/api/auth/me` / `/profile` | Protected | Fetch or update current user profile |
| `GET` | `/api/events` & `/api/events/:id` | Public | Search, filter, sort, and inspect campus events |
| `POST / PUT / DELETE` | `/api/events` & `/api/events/:id` | Admin | Create, edit, and delete events |
| `GET` | `/api/registrations/stats` | Public | Aggregated statistics for Homepage counters |
| `POST / GET / PUT` | `/api/registrations` / `/my` / `/:id/cancel` | Protected | Book seats, list user passes, cancel bookings |
| `GET / PUT` | `/api/registrations/admin/*` | Admin | Admin BI analytics, attendee list & status updates |
| `POST / GET / PUT` | `/api/contact` / `/:id/status` | Public / Admin | Submit & manage campus contact inquiries |

---

## Academic Credits

- **Author:** Ishita Prajapati (`Roll No.: 202510116100111`) — MCA, KIET Group of Institutions
- **Supervisor:** Ms. Anita Yadav (Assistant Professor, Department of Computer Applications)
- **Course:** Web Development - II (`CA222B`), Academic Session 2026–27
