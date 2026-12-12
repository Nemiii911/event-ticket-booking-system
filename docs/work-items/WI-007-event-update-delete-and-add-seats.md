# WI-007: Event Update, Delete & Add Seats

- **Work Item ID:** WI-007
- **Title:** Event Update, Delete & Add Seats
- **Objective:** Implement admin-only `PUT /api/events/:id`, `DELETE /api/events/:id`, and `POST /api/events/:id/add-seats`.
- **Module:** `events`
- **Requirement References:** `FR-009`, `FR-010`, `FR-011`, `BR-001`
- **Scope:** Update event details (enforcing unique `eventCode`), delete event, atomically add seats.
- **Out of Scope:** Ticket booking (`WI-008`), frontend admin UI (`WI-014`).
- **Dependencies:** WI-005
- **Technical Approach:** Use `$inc` for `add-seats`; validate ObjectId params; check `eventCode` uniqueness on update (excluding self).
- **Backend Changes:** Extend `event.validators.ts`, `event.repository.ts`, `event.service.ts`, `event.controller.ts`, `event.routes.ts`.
- **Frontend Changes:** None.
- **Database Changes:** None.
- **API Contracts:**
  - `PUT /api/events/:id` -> `200 OK` `{ event }`
  - `DELETE /api/events/:id` -> `200 OK` `{ message: 'Event deleted' }`
  - `POST /api/events/:id/add-seats` `{ seats: number }` -> `200 OK` `{ event }`
- **Business Rules:** Admin only (`403` for regular users); `BR-001` unique `eventCode` on update; `seats` must be whole number `>= 1`.
- **Edge Cases:** Updating `eventCode` to own existing code succeeds; updating to another event's code returns `409`; invalid ObjectId (`400`); non-existent ID (`404`); `seats <= 0` or float (`400`).
- **Test Scenarios:**
  1. Admin updates event details; duplicate `eventCode` returns 409.
  2. Admin deletes event; subsequent fetch returns 404.
  3. Admin adds seats (`{ seats: 50 }`); `seatsAvailable` increases by 50.
  4. Non-admin receives 403 on all 3 endpoints.
- **Acceptance Criteria:** All update, delete, add-seats unit & integration tests pass.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-007/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, API response examples, `implementation-notes.md`.
