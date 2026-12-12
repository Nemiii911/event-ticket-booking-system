# Module: `events`

## 1. Module Overview
Manages the lifecycle of events: creation, updating, deletion, seat additions (Admin only), upcoming event listing, and multi-criteria search/filtering (Protected).

## 2. Responsibilities
- Persist and validate event records.
- Enforce unique `eventCode` across all events on create and update.
- List upcoming events (`dateTime > now`).
- Search and filter events by `name`, `venue`, `category`, date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
- Atomically increment `seatsAvailable` when an admin adds seats.

## 3. Scope and Boundaries
- **In Scope:** `Event` model, `EventRepository`, `EventService`, `EventController`, `events.routes.ts`, `events.validators.ts`.
- **Out of Scope:** Ticket booking and cancellation (owned by `bookings`, though `bookings` calls `EventRepository` atomic seat methods).

## 4. Functional Requirements
- `FR-005`: Event data model fields
- `FR-006`: `POST /api/events` (Admin)
- `FR-007`: `GET /api/events` (Protected)
- `FR-008`: `GET /api/events/search` (Protected)
- `FR-009`: `PUT /api/events/:id` (Admin)
- `FR-010`: `DELETE /api/events/:id` (Admin)
- `FR-011`: `POST /api/events/:id/add-seats` (Admin)

## 5. Business Rules
- `BR-001`: `eventCode` must be unique (case-insensitive or normalized uppercase). Adding/updating with a duplicate code returns `409 Conflict`.
- `GET /api/events` returns only upcoming events (`dateTime > now`), sorted ascending by `dateTime`.
- `POST /api/events/:id/add-seats` requires `seats` to be a whole number >= 1.
- Deleting an event with existing `confirmed` bookings is rejected with `409 Conflict` to preserve booking integrity (documented ambiguity resolution).

## 6. Dependencies
- `auth` (`requireAuth`, `requireAdmin`).
- `infrastructure` (MongoDB, Zod validation, error classes).

## 7. Database Entities and Relationships
- **Event (`events` collection):**
  - `_id`: ObjectId
  - `eventCode`: string (required, unique, uppercase, trimmed, indexed)
  - `name`: string (required, trimmed, text/regex searchable)
  - `venue`: string (required, trimmed)
  - `category`: string (required, e.g., `concert`, `conference`, `sports`, `theatre`, etc.)
  - `dateTime`: Date (required, indexed)
  - `ticketPrice`: number (required, >= 0)
  - `seatsAvailable`: number (required, integer >= 0)
  - `createdBy`: ObjectId (ref `User`)
  - `createdAt`, `updatedAt`: Date

## 8. API Endpoints
- `POST /api/events` (Admin) — Create event -> `201 Created`
- `GET /api/events` (Protected) — List upcoming events -> `200 OK`
- `GET /api/events/search` (Protected) — Query params: `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` -> `200 OK`
- `PUT /api/events/:id` (Admin) — Update event -> `200 OK`
- `DELETE /api/events/:id` (Admin) — Delete event -> `200 OK` / `204 No Content`
- `POST /api/events/:id/add-seats` (Admin) — Body: `{ seats: number }` -> `200 OK`

## 9. Frontend Responsibilities
- Consumed by `frontend-events` for dashboard, search/filter, and admin CRUD/add-seats forms.

## 10. Validation Rules
- `eventCode`: non-empty string (2–30 chars).
- `name`, `venue`, `category`: non-empty strings.
- `dateTime`: valid ISO 8601 date string; on create, must be a future date.
- `ticketPrice`: finite number >= 0.
- `seatsAvailable`: integer >= 0 (on create); `seats` integer >= 1 (on add-seats).
- Search params: `minPrice <= maxPrice`, `startDate <= endDate` when both provided.

## 11. Error Handling
- `400 Bad Request`: Invalid ID format, invalid payload, invalid search range.
- `401 Unauthorized` / `403 Forbidden`: Auth/role failures.
- `404 Not Found`: Event ID does not exist.
- `409 Conflict`: Duplicate `eventCode`, or deleting event with confirmed bookings.

## 12. Security Considerations
- All write operations require `requireAuth` + `requireAdmin`.
- Escape regex special characters in `name`/`venue` search queries to prevent ReDoS.

## 13. Unit Testing Requirements
- Zod validator tests for create, update, search, add-seats.
- `EventService` unit tests (unique code conflict, search query builder, add-seats validation).

## 14. Integration Testing Requirements
- Full CRUD + search + add-seats against real MongoDB.
- Verify MongoDB unique index on `eventCode` and atomic `$inc` on `add-seats`.

## 15. Acceptance Criteria
- All 6 event endpoints work per contract, unique `eventCode` is strictly enforced, search filters accurately, and all tests pass.
