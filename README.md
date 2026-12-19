# WaitLess — Digital Token & Queue Management System

A responsive React + Vite frontend for **WaitLess**, a digital queue management platform where **online bookings** and **walk-in tokens** share one unified queue per service.

> **Demo Notice:** This frontend currently runs on local mock data stored in `localStorage` so you can test the full customer → dashboard flow in the browser. Real-time sync, push/SMS alerts, and secure authentication are **not active** until Firebase is integrated.

## Tech Stack
- **React 19** (Functional components + Hooks + Context API)
- **Vite 8**
- **React Router DOM 7**
- **Lucide React** (UI icons)
- **Plain CSS3** with design tokens (`src/styles/variables.css`)

## Running Locally
```bash
npm install
npm run dev
```

Build and lint:
```bash
npm run build
npm run lint
```

## Project Structure (`src/`)
```text
src/
├── assets/               # Static assets
├── components/           # Reusable UI (Navbar, Footer, Cards, SearchBar, Badges)
├── data/                 # Mock data + QueueContext (Firebase-ready state layer)
├── Layouts/              # CustomerLayout (public site) & AdminLayout (dashboard)
├── Pages/                # Customer pages + business/ dashboard pages
├── Routes/               # AppRoutes.jsx (nested layout routing)
├── styles/               # variables.css & global.css
├── App.jsx
├── index.css
└── main.jsx
```

## Key Features Implemented

### Customer Website (`CustomerLayout`)
- **Homepage (`/`)** — Hero with live-style sample queue preview, search bar, category chips, popular businesses, 4-step How It Works, benefits, and CTAs.
- **Explore Businesses (`/explore`)** — URL-synced search (by name, area, city, category, or service), category filter chips, and **Tokens open only** toggle.
- **Business Details (`/businesses/:businessId`)** — Hours, address, contact info, current queue snapshot, and service cards with waiting counts.
- **Booking Flow (`/book/:businessId`)** — 4-step booking wizard (Select Service → Details with validation → Review → Confirmed Token).
- **Track Token (`/track`, `/track/:tokenId`)** — Token lookup, sample chips, people ahead, estimated wait, progress bar, and shared queue list.
- **My Bookings (`/my-bookings`)** — Active and past tokens grouped by tabs with live counts.
- **Login & Register (`/login`, `/register`)** — Frontend UI previews with Customer / Business Owner tabs and validation (no fake authentication).

### Business Dashboard (`AdminLayout`)
- **Overview (`/business/dashboard`)** — KPI cards, Now Serving spotlight, Call Next action, and unified queue preview.
- **Queue Management (`/business/queue`)** — Online + walk-in tokens in one common service queue with filters and status controls (`Serve`, `Complete`, `Skip`, `No-show`, `Re-queue`).
- **Walk-in Token (`/business/walk-in`)** — Desk registration form adding walk-in tokens straight into the shared queue.
- **Manage Services (`/business/services`)** — Add, edit, pause, and reactivate services.
- **Daily Statistics (`/business/statistics`)** — Pure-CSS status and online-vs-walk-in bar charts + per-service table.
- **Business Profile (`/business/profile`)** — Edit public details, hours, and online booking availability.
- Includes a **Demo Business Switcher** in the top bar and a **Reset demo data** button in the customer footer.

## Firebase Integration Roadmap
All mock data and mutations live inside `src/data/QueueContext.jsx`:
1. Install `firebase` and add `src/data/firebase.js` using `.env` keys.
2. Replace `Login` / `Register` form handlers with Firebase Authentication (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`).
3. Swap `QueueContext` read selectors with Firestore `onSnapshot` listeners for real-time queue updates.
4. Swap `createToken`, `updateTokenStatus`, `callNextToken`, and service/business mutations with Firestore `addDoc`, `updateDoc`, and transactions (so token numbers stay strictly unique under concurrent bookings).
5. Enforce Firestore Security Rules so customers can only read/create their own bookings and business owners can only manage their own business queue.
