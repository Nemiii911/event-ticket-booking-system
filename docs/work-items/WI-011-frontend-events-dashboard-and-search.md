# WI-011: Frontend Upcoming Events Dashboard & Search/Filter

- **Work Item ID:** WI-011
- **Title:** Frontend Upcoming Events Dashboard & Search/Filter
- **Objective:** Build the Upcoming Events Dashboard with event cards and search/filter controls (name, venue, category, date range, price range).
- **Module:** `frontend-events`
- **Requirement References:** `FR-016`, `FR-017`, `NFR-004`
- **Scope:** Events dashboard page, `EventCard` component, `EventSearchBar` component, TanStack Query hooks for `/api/events` and `/api/events/search`.
- **Out of Scope:** Ticket booking modal (`WI-012`), Admin CRUD (`WI-014`).
- **Dependencies:** WI-006, WI-010
- **Technical Approach:** TDD with Vitest + RTL; switch between `/api/events` (no active filters) and `/api/events/search` (active filters); handle loading, empty, and error states.
- **Backend Changes:** None.
- **Frontend Changes:** `modules/events/EventsDashboardPage.tsx`, `components/EventCard.tsx`, `components/EventSearchBar.tsx`, `hooks/useEvents.ts`.
- **Database Changes:** None.
- **API Contracts:** Consumes `GET /api/events` and `GET /api/events/search`.
- **Business Rules:** Display event code, name, venue, category, date/time, price, and seats available.
- **Edge Cases:** Empty search results state, API error retry state, clear filters button.
- **Test Scenarios:**
  1. Renders upcoming events list with all required event fields.
  2. Submitting search/filter inputs triggers `/api/events/search` with expected query params.
  3. Displays loading skeleton, empty state, and error state appropriately.
- **Acceptance Criteria:** Dashboard & search/filter UI pass all component tests.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-011/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, screenshots, `implementation-notes.md`.
