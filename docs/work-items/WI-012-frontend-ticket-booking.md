# WI-012: Frontend Ticket Booking Flow

- **Work Item ID:** WI-012
- **Title:** Frontend Ticket Booking Flow
- **Objective:** Add "Book" button and ticket quantity selection modal/form on each event card, disabled when sold out or already started.
- **Module:** `frontend-events`
- **Requirement References:** `FR-018`, `BR-002`, `BR-003`
- **Scope:** `BookTicketsModal` component, "Book" button state logic on `EventCard`, mutation hook calling `POST /api/events/:id/book`, query cache invalidation.
- **Out of Scope:** My Bookings page (`WI-013`).
- **Dependencies:** WI-008, WI-011
- **Technical Approach:** TDD with Vitest + RTL; Zod/RHF validates `1 <= tickets <= seatsAvailable` whole number; show live total price preview (`tickets * ticketPrice`).
- **Backend Changes:** None.
- **Frontend Changes:** `modules/events/components/BookTicketsModal.tsx`, update `EventCard.tsx`, `hooks/useBookTickets.ts`.
- **Database Changes:** None.
- **API Contracts:** Consumes `POST /api/events/:id/book`.
- **Business Rules:** "Book" button disabled if `seatsAvailable <= 0` or `dateTime <= now`; invalid ticket count rejected before submit.
- **Edge Cases:** Sold-out event badge + disabled button, past/started event disabled button, backend 409 conflict error shown in modal.
- **Test Scenarios:**
  1. "Book" button is disabled when `seatsAvailable === 0` or `dateTime` is in the past.
  2. Selecting valid quantity submits `POST /api/events/:id/book` and invalidates events & bookings queries.
  3. Entering 0, negative, or > `seatsAvailable` shows validation error.
- **Acceptance Criteria:** Booking modal & button rules pass all component tests.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-012/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, screenshots, `implementation-notes.md`.
