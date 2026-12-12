# WI-013 Implementation Notes

- **Branch:** `feature/WI-013-frontend-my-bookings`
- **Summary:** Implemented `useMyBookings` and `useCancelBooking` hooks, `MyBookingsPage` with status badges and conditional "Cancel Booking" button (only for `confirmed` bookings whose event has not started), and wired `/bookings` into `App.tsx`.
- **TDD Evidence:**
  - `red-phase.txt`: `bookings.my.test.tsx` failed before `MyBookingsPage` existed.
  - `green-phase.txt`: All 11 frontend tests, ESLint, and TypeScript checks passed.
