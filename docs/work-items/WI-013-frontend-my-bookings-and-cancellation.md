# WI-013: Frontend My Bookings & Cancellation UI

- **Work Item ID:** WI-013
- **Title:** Frontend My Bookings & Cancellation UI
- **Objective:** Build the "My Bookings" page listing the logged-in user's bookings with a "Cancel" button on eligible bookings.
- **Module:** `frontend-bookings`
- **Requirement References:** `FR-019`, `BR-005`, `BR-006`
- **Scope:** `MyBookingsPage`, `BookingCard`, cancel confirmation action, TanStack Query hooks for `GET /api/bookings/me` and `POST /api/bookings/:id/cancel`.
- **Out of Scope:** Booking creation (`WI-012`).
- **Dependencies:** WI-009, WI-010
- **Technical Approach:** TDD with Vitest + RTL; compute `canCancel = status === 'confirmed' && new Date(event.dateTime) > new Date()`.
- **Backend Changes:** None.
- **Frontend Changes:** `modules/bookings/MyBookingsPage.tsx`, `components/BookingCard.tsx`, `hooks/useMyBookings.ts`.
- **Database Changes:** None.
- **API Contracts:** Consumes `GET /api/bookings/me` and `POST /api/bookings/:id/cancel`.
- **Business Rules:** "Cancel" button hidden/disabled if already cancelled or event has started.
- **Edge Cases:** Empty bookings state, API error on cancel, optimistic/invalidated refresh of both `['bookings']` and `['events']`.
- **Test Scenarios:**
  1. Displays user's bookings with event name, tickets, total price, booking date, and status badge.
  2. "Cancel" button enabled for confirmed future booking; disabled/hidden for cancelled or past event booking.
  3. Clicking Cancel calls `POST /api/bookings/:id/cancel` and updates UI.
- **Acceptance Criteria:** My Bookings & cancellation UI pass all component tests.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-013/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, screenshots, `implementation-notes.md`.
