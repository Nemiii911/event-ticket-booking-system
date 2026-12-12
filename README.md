# EventPulse — Event Ticket Booking System

A full-stack **MERN + TypeScript** Event Ticket Booking System built using **Test-Driven Development (TDD)**, modular layered architecture, and concurrency-safe MongoDB atomic operations.

- **Live Frontend (Vercel):** https://event-ticket-booking-system-fronten-ebon.vercel.app/
- **Deployment Guide:** [DEPLOYMENT.md](DEPLOYMENT.md)

---

## Features

- **Authentication & RBAC:** User registration, login, bcrypt password hashing, JWT Bearer authentication, and role-based access control (`user` vs `admin`).
- **Event Management (Admin):** Create, update, delete events, enforce unique `eventCode`, and atomically add seat inventory.
- **Event Discovery (Protected):** View upcoming events sorted chronologically, and search/filter by name, venue, category, date range, and price range.
- **Ticket Booking & Concurrency Safety:** Atomic seat reservation prevents overbooking under concurrent requests; validates whole-number ticket counts, blocks past events, and snapshots historical ticket prices.
- **Booking History & Cancellation:** Users view their own bookings (`My Bookings`) and can cancel confirmed bookings before the event starts, restoring seats atomically without double-cancellation.
- **Responsive React SPA:** Built with React, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, and Zod.

---

## Technology Stack

- **Backend:** Node.js, TypeScript, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Lucide Icons
- **Testing:** Vitest, Supertest, real MongoDB integration tests, React Testing Library, Playwright (E2E)

---

## Architecture Overview

The backend follows a **layered modular monolith** (`auth`, `events`, `bookings`) with thin controllers, constructor-injected services, and Mongoose repositories:
- `docs/ARCHITECTURE.md` — System diagrams, concurrency-safe booking/cancellation flows, and security model.
- `docs/DESIGN_PATTERNS.md` — Repository, Dependency Injection, Strategy (search query builder), Error Factory (`AppError`), and Frontend Facade patterns.
- `docs/REQUIREMENT_TRACEABILITY.md` — Full traceability from PDF requirements to work items, tests, and evidence.

---

## Local Setup & Running Instructions

### Prerequisites
- Node.js >= 20
- MongoDB running locally (default: `mongodb://127.0.0.1:27017`)

### 1. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_ticket_booking
JWT_SECRET=change-me-to-a-long-random-secret-key
JWT_EXPIRES_IN=24h
CORS_ORIGIN=http://localhost:5173
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@eventpulse.local
ADMIN_PASSWORD=AdminPassword123!
```

### 3. Seed Admin Account
```bash
npm --prefix backend run seed
```

### 4. Run Backend & Frontend
```bash
# Terminal 1 (Backend API on http://localhost:5000)
npm run dev:backend

# Terminal 2 (Frontend SPA on http://localhost:5173)
npm run dev:frontend
```

---

## Testing Instructions & Test Report

### Run Unit, Integration, and Component Tests
```bash
# Run all backend (real MongoDB) + frontend tests
npm test

# Coverage reports
npm --prefix backend run test:coverage
npm --prefix frontend run test:coverage

# Playwright E2E tests (with backend + frontend running)
npm --prefix frontend run test:e2e

# Linting, Type-checking, Production Build
npm run lint
npm run typecheck
npm run build
```

### Verified Test Summary
- **Backend (Vitest + Supertest + Real MongoDB):** 11 test files, **40/40 tests passed** (`96.94%` statement/line coverage).
- **Frontend (Vitest + React Testing Library):** 6 test files, **13/13 tests passed** (`89.30%` statement/line coverage).
- **End-to-End (Playwright Chromium against live Express + MongoDB + Vite):** **1/1 full-stack E2E suite passed**.
- **Linting, Type-check, and Production Build:** Passed with 0 errors and 0 warnings.

---

## API Documentation

### Auth
- `POST /api/auth/register` — Register a new user (`{ name, email, password }`) → `201 Created`
- `POST /api/auth/login` — Authenticate user (`{ email, password }`) → `200 OK`

### Events (Protected — Requires `Authorization: Bearer <token>`)
- `GET /api/events` — List upcoming events
- `GET /api/events/search?name=&venue=&category=&startDate=&endDate=&minPrice=&maxPrice=` — Search & filter events
- `POST /api/events` *(Admin only)* — Create event
- `PUT /api/events/:id` *(Admin only)* — Update event
- `DELETE /api/events/:id` *(Admin only)* — Delete event
- `POST /api/events/:id/add-seats` *(Admin only)* — Add seats (`{ seats }`)

### Bookings (Protected — Requires `Authorization: Bearer <token>`)
- `POST /api/events/:id/book` — Book tickets (`{ tickets }`)
- `GET /api/bookings/me` — View logged-in user's bookings
- `POST /api/bookings/:id/cancel` — Cancel own booking before event start

---

## Screenshots

| Login | Admin Dashboard |
| :---: | :---: |
| ![Login Page](evidence/WI-015/screenshots/01-login-page.png) | ![Admin Dashboard](evidence/WI-015/screenshots/02-admin-dashboard.png) |

| Upcoming Events & Search | Booking Modal |
| :---: | :---: |
| ![Events Dashboard](evidence/WI-015/screenshots/03-events-dashboard.png) | ![Booking Modal](evidence/WI-015/screenshots/04-booking-modal.png) |

| My Bookings |
| :---: |
| ![My Bookings](evidence/WI-015/screenshots/05-my-bookings.png) |

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google DeepMind Agentic AI Assistant):** Used across planning, architecture design, TDD test authoring, backend/frontend TypeScript implementation, and verification.

### How Each Tool Was Used
- **Planning & Architecture:** Extracted all requirements from the assessment PDF into structured traceability matrices, module specifications, architecture docs, and 15 granular work items.
- **Test-Driven Development (Red-Green-Refactor):** Generated failing unit, real-MongoDB integration, React Testing Library, and Playwright E2E tests first, captured RED evidence, implemented minimal clean code to reach GREEN, and refactored for SOLID compliance.
- **Concurrency & Edge-Case Verification:** Designed and verified atomic MongoDB `findOneAndUpdate` seat reservation and double-cancellation guards under parallel `Promise.all` requests.
- **Session History Preservation:** Complete, unedited AI session transcript is preserved in [`prompts/antigravity-session-transcript.jsonl`](prompts/antigravity-session-transcript.jsonl).

### Review & Validation
- Every AI-generated test and implementation file was executed against a real local MongoDB instance, Vite/React Testing Library, ESLint, strict TypeScript (`tsc --noEmit`), and Playwright Chromium E2E tests.
- All Red/Green outputs, coverage metrics, and screenshots were captured directly from actual command runs.

### Reflection
Using an AI coding agent with strict TDD guardrails (`Red → Green → Refactor`), per-work-item feature branches, and real-database integration testing accelerated boilerplate and test authoring while keeping architecture, security boundaries, and business rules verifiable at every step.
