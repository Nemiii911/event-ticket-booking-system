# Module: `frontend-events`

## 1. Module Overview
Implements the Upcoming Events Dashboard, Event Search & Filtering, Ticket Booking UI, and Admin Event Management UI (Create, Update, Delete, Add Seats).

## 2. Responsibilities
- Fetch and display upcoming events from `GET /api/events`.
- Provide search and filter controls (name, venue, category, date range, price range) wired to `GET /api/events/search`.
- Provide a "Book" button and quantity selector/modal on each event card, disabled when `seatsAvailable === 0` or `dateTime <= now`.
- Provide Admin Dashboard (`/admin`) with forms/modals to create, update, delete events, and add seats.

## 3. Scope and Boundaries
- **In Scope:** `modules/events/` (components, hooks, API functions, schemas).
- **Out of Scope:** "My Bookings" list and cancellation (`frontend-bookings`), auth forms (`frontend-shell`).

## 4. Functional Requirements
- `FR-016`: Upcoming events dashboard
- `FR-017`: Search and filter events
- `FR-018`: "Book" button with quantity selection, disabled when sold out or started
- `FR-020`: Admin UI to add, update, delete events, and add seats

## 5. Business Rules
- "Book" button must be disabled if `seatsAvailable <= 0` or `new Date(event.dateTime) <= new Date()`.
- Ticket quantity input must be a whole number between `1` and `seatsAvailable`.
- Admin controls are visible and accessible only when `user.role === 'admin'`.

## 6. Dependencies
- `frontend-shell` (API client, auth context, UI primitives).
- Backend `events` and `bookings` APIs.

## 7. Database Entities and Relationships
- N/A (Consumes `Event` and `Booking` DTOs).

## 8. API Endpoints
- `GET /api/events`
- `GET /api/events/search`
- `POST /api/events/:id/book`
- `POST /api/events` (Admin)
- `PUT /api/events/:id` (Admin)
- `DELETE /api/events/:id` (Admin)
- `POST /api/events/:id/add-seats` (Admin)

## 9. Frontend Responsibilities
- Invalidate TanStack Query caches (`['events']`, `['bookings']`) after booking or admin mutations.
- Display loading skeletons, empty state ("No upcoming events match your filters"), and error banners.

## 10. Validation Rules
- Booking quantity: integer >= 1 and <= `seatsAvailable`.
- Admin event form: `eventCode`, `name`, `venue`, `category`, future `dateTime`, `ticketPrice >= 0`, `seatsAvailable >= 0`.
- Add seats form: integer `seats >= 1`.

## 11. Error Handling
- Surface 409 (duplicate event code, insufficient seats, delete with bookings) and 400 validation errors clearly in modals/alerts.

## 12. Security Considerations
- Admin UI guarded by `AdminRoute`; backend still enforces `requireAdmin`.

## 13. Unit Testing Requirements
- Event card tests ("Book" disabled when sold out or started, enabled otherwise).
- Search/filter form tests verifying query params passed to API.
- Booking modal validation tests.
- Admin event CRUD and add-seats form tests.

## 14. Integration Testing Requirements
- Playwright E2E flows for search/filter, booking tickets, and admin create/update/add-seats/delete.

## 15. Acceptance Criteria
- All event discovery, filtering, booking, and admin management flows work end-to-end against the real backend.
