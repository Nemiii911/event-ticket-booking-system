# WI-005: Event Creation & Unique Event Code

- **Work Item ID:** WI-005
- **Title:** Event Creation & Unique Event Code
- **Objective:** Implement `Event` Mongoose model, `EventRepository`, `EventService.createEvent`, and `POST /api/events` (Admin only) enforcing unique `eventCode`.
- **Module:** `events`
- **Requirement References:** `FR-005`, `FR-006`, `BR-001`
- **Scope:** Event schema with all required fields, unique `eventCode` index, admin-only `POST /api/events`.
- **Out of Scope:** Event listing/search (`WI-006`), update/delete/add-seats (`WI-007`).
- **Dependencies:** WI-004
- **Technical Approach:** TDD unit tests for Zod validation & service logic; Supertest integration tests with admin & regular user tokens against real MongoDB.
- **Backend Changes:** `modules/events/event.model.ts`, `event.repository.ts`, `event.validators.ts`, `event.service.ts`, `event.controller.ts`, `event.routes.ts`.
- **Frontend Changes:** None.
- **Database Changes:** `events` collection with unique index on `eventCode` and index on `dateTime`.
- **API Contracts:** `POST /api/events` `{ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }` -> `201 Created`
- **Business Rules:** `BR-001` unique `eventCode`; `ticketPrice >= 0`; `seatsAvailable` integer `>= 0`; `dateTime` must be in the future on creation; Admin only.
- **Edge Cases:** Duplicate `eventCode` (including case difference), negative price/seats, past `dateTime`, non-admin user (403).
- **Test Scenarios:**
  1. Admin creates valid event -> 201 Created with all required fields.
  2. Regular user attempts `POST /api/events` -> 403 Forbidden.
  3. Unauthenticated request -> 401 Unauthorized.
  4. Duplicate `eventCode` -> 409 Conflict with clear error message.
  5. Invalid payload (negative price, non-integer seats, past date) -> 400 Bad Request.
- **Acceptance Criteria:** Event creation works for admins, rejects duplicates & invalid inputs, passes all tests.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-005/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, API response examples, `implementation-notes.md`.
