# Module: `frontend-bookings`

## 1. Module Overview
Implements the "My Bookings" page where authenticated users view their booking history and cancel eligible bookings.

## 2. Responsibilities
- Fetch and display the logged-in user's bookings from `GET /api/bookings/me`.
- Show event details, ticket count, total price, booking timestamp, and status (`confirmed` / `cancelled`).
- Provide a "Cancel" button only on bookings that are `confirmed` and whose event has not yet started.
- Execute cancellation via `POST /api/bookings/:id/cancel` and refresh bookings + events caches.

## 3. Scope and Boundaries
- **In Scope:** `modules/bookings/` (page, booking card/row, cancel confirmation, hooks).
- **Out of Scope:** Event discovery and ticket booking (`frontend-events`).

## 4. Functional Requirements
- `FR-019`: "My Bookings" page listing logged-in user's bookings with conditional "Cancel" button.

## 5. Business Rules
- "Cancel" button is shown/enabled only when `booking.status === 'confirmed'` AND `new Date(booking.event.dateTime) > new Date()`.
- Cancelled bookings display a `Cancelled` badge and cannot be cancelled again.

## 6. Dependencies
- `frontend-shell` (API client, auth context, UI primitives).
- Backend `bookings` API.

## 7. Database Entities and Relationships
- N/A (Consumes `Booking` DTO populated with `Event` summary).

## 8. API Endpoints
- `GET /api/bookings/me`
- `POST /api/bookings/:id/cancel`

## 9. Frontend Responsibilities
- Provide loading, empty ("You have no bookings yet"), and error states.
- Confirm cancellation before calling the API and show feedback toast/banner on success.

## 10. Validation Rules
- N/A (ID passed via route param).

## 11. Error Handling
- Display clear error message if cancellation fails (e.g., event already started or already cancelled).

## 12. Security Considerations
- Only authenticated users can access `/bookings`; backend enforces booking ownership.

## 13. Unit Testing Requirements
- Render tests for confirmed (future vs past) and cancelled bookings verifying "Cancel" button visibility/disabled state.
- Cancel action test verifying API call and UI state update.

## 14. Integration Testing Requirements
- Playwright E2E test: book tickets -> view in My Bookings -> cancel -> verify status & restored event seats.

## 15. Acceptance Criteria
- Users see their own bookings, can cancel eligible bookings, and cannot cancel past or already-cancelled bookings.
