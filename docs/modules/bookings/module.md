# Module: `bookings`

## 1. Module Overview
Handles ticket booking and cancellation with strict business-rule enforcement, historical price preservation, and concurrency-safe seat updates.

## 2. Responsibilities
- Validate and process ticket bookings for upcoming events.
- Atomically decrement `seatsAvailable` on booking to prevent overbooking.
- Persist booking records with historical `totalPrice` and `status`.
- Retrieve the authenticated user's booking history.
- Validate and process booking cancellations, atomically restoring `seatsAvailable`.

## 3. Scope and Boundaries
- **In Scope:** `Booking` model, `BookingRepository`, `BookingService`, `BookingController`, `bookings.routes.ts`, `bookings.validators.ts`.
- **Out of Scope:** Payment gateway processing (not requested in PDF), event CRUD (owned by `events`).

## 4. Functional Requirements
- `FR-012`: `POST /api/events/:id/book`
- `FR-013`: `GET /api/bookings/me`
- `FR-014`: `POST /api/bookings/:id/cancel`

## 5. Business Rules
- `BR-002`: `tickets` must be a whole number >= 1 and <= `seatsAvailable`. Invalid requests do not modify `seatsAvailable`.
- `BR-003`: Past events (`event.dateTime <= now`) cannot be booked.
- `BR-004`: Booking record stores `user`, `event`, `tickets`, `totalPrice` (`ticketPrice * tickets` at booking time), `bookedAt`, and `status` (`'confirmed' | 'cancelled'`).
- `BR-005`: Only the user who made the booking can cancel it, and only before `event.dateTime`.
- `BR-006`: Cancelling marks status `'cancelled'` and restores `tickets` to `event.seatsAvailable`. A booking cannot be cancelled twice.
- `NFR-006`: Concurrent bookings must never cause negative `seatsAvailable` or overbooking.

## 6. Dependencies
- `auth` (`requireAuth`).
- `events` (`Event` model / `EventRepository` atomic seat operations).
- `infrastructure` (MongoDB, Zod, error classes).

## 7. Database Entities and Relationships
- **Booking (`bookings` collection):**
  - `_id`: ObjectId
  - `user`: ObjectId (ref `User`, required, indexed)
  - `event`: ObjectId (ref `Event`, required, indexed)
  - `tickets`: number (required, integer >= 1)
  - `unitPrice`: number (snapshot of `event.ticketPrice` at booking time)
  - `totalPrice`: number (`unitPrice * tickets`)
  - `status`: `'confirmed' | 'cancelled'` (default: `'confirmed'`)
  - `bookedAt`: Date (default: `Date.now`)
  - `cancelledAt`: Date (optional)
  - `createdAt`, `updatedAt`: Date

## 8. API Endpoints
- `POST /api/events/:id/book` (Protected) — Body: `{ tickets: number }` -> `201 Created`
- `GET /api/bookings/me` (Protected) — Returns user's bookings populated with event summary -> `200 OK`
- `POST /api/bookings/:id/cancel` (Protected) — Cancels booking -> `200 OK`

## 9. Frontend Responsibilities
- Consumed by `frontend-events` (booking action) and `frontend-bookings` (My Bookings & cancellation).

## 10. Validation Rules
- `tickets`: integer (`Number.isInteger`), `>= 1`.
- `:id`: valid MongoDB ObjectId.

## 11. Error Handling
- `400 Bad Request`: Non-integer or `< 1` tickets, past event booking, cancelling after event start, invalid ObjectId.
- `401 Unauthorized`: Missing/invalid JWT.
- `403 Forbidden`: User attempts to cancel another user's booking.
- `404 Not Found`: Event or booking not found.
- `409 Conflict`: Insufficient seats available, or booking already cancelled.

## 12. Security Considerations
- User ID always comes from verified JWT (`req.user.id`), never from request body.
- Ownership check enforced in `BookingService.cancelBooking` before any state mutation.

## 13. Unit Testing Requirements
- Ticket count validation tests (0, negative, float, string).
- Total price calculation tests.
- Ownership, past-event, and double-cancellation guard tests.

## 14. Integration Testing Requirements
- Real MongoDB tests for booking, seat decrement, and historical price preservation (update event price after booking -> booking `totalPrice` unchanged).
- Concurrency test: N parallel booking requests for M < N*tickets seats -> exact seat count never goes negative.
- Cancellation test: seats restored, second cancel rejected, other user rejected, past event rejected.

## 15. Acceptance Criteria
- All booking & cancellation rules enforced, concurrency test passes with zero overbooking, and all unit/integration tests pass.
