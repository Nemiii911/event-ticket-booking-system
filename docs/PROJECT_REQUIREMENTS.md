# Project Requirements Specification

**Source of Truth:** `Event Ticket Booking System Incubyte Assessment.pdf` (Pages 1–4)

## 1. Project Objectives
- **OBJ-001 (PDF p.1):** Design, build, and test a full-stack Event Ticket Booking System.
- **OBJ-002 (PDF p.1):** Demonstrate skills in RESTful API development, persistent database management, modern SPA frontend implementation, Test-Driven Development (TDD), clean coding, and transparent AI-assisted workflows.

---

## 2. Functional Requirements

### 2.1 Authentication & Authorization
- **FR-001 (PDF p.1):** **User Registration** — Users must be able to register via `POST /api/auth/register`.
- **FR-002 (PDF p.1):** **User Login** — Users must be able to log in via `POST /api/auth/login`.
- **FR-003 (PDF p.1):** **Token-Based Authentication** — Implement JWT authentication to secure protected API endpoints.
- **FR-004 (PDF p.1):** **Role-Based Authorization (Admin vs Regular User)** — Restrict administrative endpoints (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) to Admin users only.

### 2.2 Event Management (Backend)
- **FR-005 (PDF p.1):** **Event Data Model** — Every event must have a unique ID, event code, name, venue, category (e.g., concert, conference, sports, theatre), date and time, ticket price, and number of seats available.
- **FR-006 (PDF p.1):** **Create Event (Admin Only)** — `POST /api/events` creates a new event.
- **FR-007 (PDF p.1):** **List Upcoming Events** — `GET /api/events` returns a list of all upcoming events (protected).
- **FR-008 (PDF p.1):** **Search & Filter Events** — `GET /api/events/search` searches/filters events by name, venue, category, date range, or price range (protected).
- **FR-009 (PDF p.1):** **Update Event (Admin Only)** — `PUT /api/events/:id` updates an event's details.
- **FR-010 (PDF p.1):** **Delete Event (Admin Only)** — `DELETE /api/events/:id` deletes an event.
- **FR-011 (PDF p.1):** **Add Seats to Event (Admin Only)** — `POST /api/events/:id/add-seats` adds seats to an event (e.g., `{ "seats": 50 }`).

### 2.3 Ticket Booking & Cancellation (Backend)
- **FR-012 (PDF p.1):** **Book Tickets** — `POST /api/events/:id/book` books tickets for an event (`{ "tickets": 2 }`) and decreases available seats by that amount (protected).
- **FR-013 (PDF p.1):** **View My Bookings** — `GET /api/bookings/me` returns the logged-in user's bookings (protected).
- **FR-014 (PDF p.1):** **Cancel Booking** — `POST /api/bookings/:id/cancel` cancels a booking (only by the user who made it) (protected).

### 2.4 Frontend Application (SPA)
- **FR-015 (PDF p.2):** **Registration & Login UI** — User registration and login forms.
- **FR-016 (PDF p.2):** **Upcoming Events Dashboard** — Dashboard/homepage displaying all upcoming events.
- **FR-017 (PDF p.2):** **Event Search & Filtering UI** — Controls to search and filter events by name, venue, category, date range, and price range.
- **FR-018 (PDF p.2):** **Event Booking UI** — "Book" button on each event allowing ticket quantity selection; disabled if sold out or already started.
- **FR-019 (PDF p.2):** **My Bookings Page** — Lists the logged-in user's bookings with a "Cancel" button on bookings that can still be cancelled.
- **FR-020 (PDF p.2):** **Admin Event Management UI** — Forms/UI for Admin users to add, update, and delete events, and to add seats.

---

## 3. Business Rules
- **BR-001 (PDF p.2):** **Unique Event Code** — No two events may share an event code. Adding or updating an event with an existing code must be rejected with a clear error.
- **BR-002 (PDF p.2):** **Ticket Count Validation** — Ticket count must be a whole number >= 1 and <= seats available. Invalid requests must be rejected with a clear error, and `seatsAvailable` must not change.
- **BR-003 (PDF p.2):** **No Past Events Booking** — An event whose date and time have already passed cannot be booked.
- **BR-004 (PDF p.2):** **Booking Record Integrity** — Every successful booking must store: user, event, number of tickets, total price (`ticketPrice` at time of booking * `tickets`), date and time of booking, and status (`confirmed` or `cancelled`).
- **BR-005 (PDF p.2):** **Cancellation Ownership & Timing** — Only the user who made a booking can cancel it, and only before the event starts.
- **BR-006 (PDF p.2):** **Cancellation Side Effects & Idempotency** — Cancelling marks the booking as `cancelled` and returns its tickets to `seatsAvailable`. A booking cannot be cancelled twice.

---

## 4. Technical & Non-Functional Requirements
- **NFR-001 (PDF p.1):** **Backend Technology Stack** — Node.js / TypeScript with Express.js.
- **NFR-002 (PDF p.1):** **Persistent Database** — Real MongoDB database (via Mongoose); an in-memory database is not sufficient.
- **NFR-003 (PDF p.2):** **Frontend Technology Stack** — HTML5, CSS3, Tailwind CSS, and React (with TypeScript, Vite, React Router, TanStack Query, React Hook Form, Zod).
- **NFR-004 (PDF p.2):** **UI/UX Quality** — Visually appealing, responsive design with loading, error, and empty states.
- **NFR-005 (PDF p.2):** **Clean Coding & SOLID** — Clean, readable, maintainable code following SOLID principles, clear naming, and meaningful comments.
- **NFR-006 (PDF p.1–2):** **Booking Concurrency Safety** — Prevent overbooking under concurrent requests using atomic database operations.
- **NFR-007 (PDF p.1–2):** **Security** — Password hashing (bcrypt/argon2), JWT validation, input validation (Zod), RBAC enforcement.

---

## 5. Process, AI Usage & Deliverable Requirements
- **PR-001 (PDF p.2):** **Test-Driven Development (TDD)** — Write tests before implementation following Red-Green-Refactor, with high test coverage and meaningful test cases.
- **PR-002 (PDF p.3):** **Git & Version Control** — Frequent commits with clear, descriptive messages narrating the development journey. Fresh repository with first commit dated after receiving the assessment.
- **PR-003 (PDF p.3):** **AI Co-Authorship Trailers** — Every AI-assisted commit must end with two empty lines followed by `Co-authored-by: AI Tool Name <AI@users.noreply.github.com>`.
- **PR-004 (PDF p.3):** **Mandatory `My AI Usage` in `README.md`** — Document AI tools used, how they were used, and reflection on impact.
- **PR-005 (PDF p.3–4):** **Complete AI Chat History in `prompts/`** — Store raw, unedited/unsummarized AI conversation history in `prompts/` at repo root (redacting only credentials/PII/local paths if needed).
- **PR-006 (PDF p.3):** **Comprehensive `README.md`** — Project explanation, local setup/run instructions (backend & frontend), application screenshots, and `My AI Usage`.
- **PR-007 (PDF p.3):** **Test Report** — Deliver a test report showing test suite results.
- **PR-008 (PDF p.3–4):** **Submission Packaging** — Public GitHub repository or verified Git bundle (`git bundle create <name>.bundle --all` & `git bundle verify`).
