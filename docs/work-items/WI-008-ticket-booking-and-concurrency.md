# WI-008: Ticket Booking & Concurrency Control

- **Work Item ID:** WI-008
- **Title:** Ticket Booking & Concurrency Control
- **Objective:** Implement `Booking` model, `BookingRepository`, `BookingService.bookTickets`, and `POST /api/events/:id/book` with atomic seat decrement and all booking business rules.
- **Module:** `bookings`
- **Requirement References:** `FR-012`, `BR-002`, `BR-003`, `BR-004`, `NFR-006`
- **Scope:** Atomic conditional seat decrement, booking creation with historical price snapshot, validation of ticket count and event start time.
- **Out of Scope:** `GET /api/bookings/me` and cancellation (`WI-009`).
- **Dependencies:** WI-005, WI-004
- **Technical Approach:** Use `Event.findOneAndUpdate({ _id, dateTime: { $gt: now }, seatsAvailable: { $gte: tickets } }, { $inc: { seatsAvailable: -tickets } })` for lock-free atomic concurrency safety.
- **Backend Changes:** `modules/bookings/booking.model.ts`, `booking.repository.ts`, `booking.validators.ts`, `booking.service.ts`, `booking.controller.ts`, `booking.routes.ts`.
- **Frontend Changes:** None.
- **Database Changes:** `bookings` collection with indexes on `user` and `event`.
- **API Contracts:** `POST /api/events/:id/book` `{ tickets: number }` -> `201 Created` `{ booking }`
- **Business Rules:** `BR-002` whole number >= 1 and <= seatsAvailable; `BR-003` no past events; `BR-004` store user, event, tickets, `totalPrice = ticketPrice * tickets`, `bookedAt`, `status: 'confirmed'`.
- **Edge Cases:** `tickets = 0`, `-2`, `1.5`, `tickets > seatsAvailable`, past event, non-existent event, 10 concurrent requests for 5 seats.
- **Test Scenarios:**
  1. Valid booking creates record with `totalPrice = ticketPrice * tickets` and decrements `seatsAvailable`.
  2. Invalid `tickets` (0, negative, float, > available) rejected; `seatsAvailable` unchanged.
  3. Past event booking rejected (400); `seatsAvailable` unchanged.
  4. Price change on event after booking does not alter historical `booking.totalPrice`.
  5. Concurrency test: 10 parallel requests of 1 ticket on a 5-seat event -> exactly 5 succeed, 5 fail (409), `seatsAvailable === 0`.
- **Acceptance Criteria:** Zero overbooking under concurrency; all business rules pass against real MongoDB.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-008/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, concurrency test log, `implementation-notes.md`.
