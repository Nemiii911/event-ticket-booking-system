# WI-006: Event Listing & Multi-Criteria Search

- **Work Item ID:** WI-006
- **Title:** Event Listing & Multi-Criteria Search
- **Objective:** Implement `GET /api/events` (upcoming events) and `GET /api/events/search` (filter by name, venue, category, date range, price range).
- **Module:** `events`
- **Requirement References:** `FR-007`, `FR-008`
- **Scope:** Protected upcoming events listing, protected search endpoint with regex-safe query building and range validation.
- **Out of Scope:** Event update/delete (`WI-007`), frontend dashboard (`WI-011`).
- **Dependencies:** WI-005
- **Technical Approach:** Note route ordering: register `/search` BEFORE `/:id` in Express router. Build filter query cleanly in `EventRepository`.
- **Backend Changes:** Extend `event.validators.ts`, `event.repository.ts`, `event.service.ts`, `event.controller.ts`, `event.routes.ts`.
- **Frontend Changes:** None.
- **Database Changes:** None (uses existing `events` indexes).
- **API Contracts:**
  - `GET /api/events` -> `200 OK` `{ events: Event[] }`
  - `GET /api/events/search?name=&venue=&category=&startDate=&endDate=&minPrice=&maxPrice=` -> `200 OK` `{ events: Event[] }`
- **Business Rules:** `GET /api/events` returns only upcoming events (`dateTime > now`), sorted ascending by `dateTime`. Both endpoints require valid JWT.
- **Edge Cases:** `minPrice > maxPrice` (400), `startDate > endDate` (400), regex special characters in `name`/`venue`, empty results `[]`.
- **Test Scenarios:**
  1. `GET /api/events` excludes past events and sorts upcoming events chronologically.
  2. `GET /api/events/search` filters accurately by `name`, `venue`, `category`, date range, price range, and combinations.
  3. Unauthenticated requests return 401.
  4. Invalid range params return 400.
- **Acceptance Criteria:** All listing & search tests pass against real MongoDB.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-006/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, API response examples, `implementation-notes.md`.
