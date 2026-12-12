# WI-006 Implementation Notes

- **Branch:** `feature/WI-006-event-search`
- **Summary:** Implemented `GET /api/events` (upcoming events sorted chronologically) and `GET /api/events/search` (filtering by `name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice` with regex escaping and range validation).
- **TDD Evidence:**
  - `red-phase.txt`: 3 new tests in `events.search.test.ts` failed with 404 before routes existed.
  - `green-phase.txt`: All 24 backend tests, ESLint, and TypeScript checks passed.
