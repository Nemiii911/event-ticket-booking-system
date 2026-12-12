# WI-009: Booking History & Cancellation

- **Work Item ID:** WI-009
- **Title:** Booking History & Cancellation
- **Objective:** Implement `GET /api/bookings/me` and `POST /api/bookings/:id/cancel` enforcing ownership, pre-event timing, atomic seat restoration, and double-cancellation prevention.
- **Module:** `bookings`
- **Requirement References:** `FR-013`, `FR-014`, `BR-005`, `BR-006`
- **Scope:** User's booking history endpoint (populated with event info) and cancellation endpoint.
- **Out of Scope:** Frontend My Bookings page (`WI-013`).
- **Dependencies:** WI-008
- **Technical Approach:** Atomic `Booking.findOneAndUpdate({ _id, user, status: 'confirmed' }, { $set: { status: 'cancelled', cancelledAt: now } })` after verifying event hasn't started, followed by atomic `$inc` on `Event.seatsAvailable`.
- **Backend Changes:** Extend `booking.repository.ts`, `booking.service.ts`, `booking.controller.ts`, `booking.routes.ts`, `booking.validators.ts`.
- **Frontend Changes:** None.
- **Database Changes:** None.
- **API Contracts:**
  - `GET /api/bookings/me` -> `200 OK` `{ bookings: Booking[] }`
  - `POST /api/bookings/:id/cancel` -> `200 OK` `{ booking }`
- **Business Rules:** `BR-005` only owner, only before event starts; `BR-006` marks `cancelled`, restores `tickets` to `seatsAvailable`, cannot cancel twice.
- **Edge Cases:** Another user tries to cancel (`403`), event already started (`400`), already cancelled (`409`), non-existent booking (`404`).
- **Test Scenarios:**
  1. `GET /api/bookings/me` returns only logged-in user's bookings.
  2. Owner cancels confirmed future booking -> status `'cancelled'`, `seatsAvailable` restored.
  3. Second cancel attempt -> 409 Conflict; seats not double-restored.
  4. Different user cancel attempt -> 403 Forbidden.
  5. Past/started event cancel attempt -> 400 Bad Request.
- **Acceptance Criteria:** All booking history & cancellation unit/integration tests pass.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-009/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, API response examples, `implementation-notes.md`.
