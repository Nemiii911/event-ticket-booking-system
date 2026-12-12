# WI-008 Implementation Notes

- **Branch:** `feature/WI-008-ticket-booking`
- **Summary:** Implemented `BookingModel`, `BookingRepository`, `bookTicketsSchema`, `BookingService.bookTickets`, `BookingController.book`, and `POST /api/events/:id/book` with atomic conditional seat reservation (`reserveSeats`) and compensating rollback on failure.
- **TDD Evidence:**
  - `red-phase.txt`: `bookings.book.test.ts` failed before `booking.model.js` existed.
  - `green-phase.txt`: All 32 backend tests (including concurrency test: 10 parallel requests for 5 seats -> 5 succeed, 5 return 409, `seatsAvailable === 0`), ESLint, and TypeScript checks passed.
