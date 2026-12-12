# WI-012 Implementation Notes

- **Branch:** `feature/WI-012-frontend-booking`
- **Summary:** Implemented `useBookTickets` mutation hook, `BookTicketsModal` with whole-number ticket validation and live total price preview, and wired "Book" button disabled states (sold out or past event) in `EventsDashboardPage`.
- **TDD Evidence:**
  - `red-phase.txt`: `events.booking.test.tsx` failed because `BookTicketsModal` did not open on clicking Book.
  - `green-phase.txt`: All 9 frontend tests, ESLint, and TypeScript checks passed.
