# WI-014: Frontend Admin Event Management UI

- **Work Item ID:** WI-014
- **Title:** Frontend Admin Event Management UI
- **Objective:** Build the Admin Dashboard (`/admin`) with forms/UI to create, update, delete events, and add seats.
- **Module:** `frontend-events`
- **Requirement References:** `FR-020`, `FR-004`, `BR-001`
- **Scope:** Admin dashboard page, `EventFormModal` (create & edit), `AddSeatsModal`, delete confirmation dialog, `AdminRoute` wiring.
- **Out of Scope:** Backend event endpoints (`WI-005`, `WI-007`).
- **Dependencies:** WI-007, WI-011
- **Technical Approach:** TDD with Vitest + RTL; reuse `EventFormModal` for create/update; invalidate `['events']` on all admin mutations.
- **Backend Changes:** None.
- **Frontend Changes:** `modules/events/AdminDashboardPage.tsx`, `components/EventFormModal.tsx`, `components/AddSeatsModal.tsx`, `hooks/useAdminEvents.ts`.
- **Database Changes:** None.
- **API Contracts:** Consumes `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`.
- **Business Rules:** Admin-only access; surface duplicate `eventCode` (409) and delete-with-bookings (409) errors clearly.
- **Edge Cases:** Validation errors on negative price/seats, duplicate code error banner, add seats <= 0 validation.
- **Test Scenarios:**
  1. Admin creates a new event via form -> calls `POST /api/events`.
  2. Admin edits an existing event -> calls `PUT /api/events/:id`.
  3. Admin adds seats -> calls `POST /api/events/:id/add-seats`.
  4. Admin deletes an event -> calls `DELETE /api/events/:id`.
- **Acceptance Criteria:** All admin UI forms and actions pass component tests.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-014/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, screenshots, `implementation-notes.md`.
