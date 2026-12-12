# Module: `frontend-shell`

## 1. Module Overview
Provides the SPA foundation: React Router setup, authentication state, protected/admin route guards, HTTP/TanStack Query client, navigation layout, and reusable UI primitives.

## 2. Responsibilities
- Manage JWT token and user profile persistence (`localStorage` + React AuthContext).
- Provide Registration (`/register`) and Login (`/login`) pages with React Hook Form + Zod validation.
- Protect authenticated routes (`ProtectedRoute`) and admin-only routes (`AdminRoute`).
- Provide shared UI components (Button, Input, Modal, Badge, Alert, Spinner, Navbar) using Tailwind CSS.
- Centralize API communication and error normalization.

## 3. Scope and Boundaries
- **In Scope:** `App.tsx`, `routes/`, `services/apiClient.ts`, `hooks/useAuth.tsx`, `components/ui/`, `modules/auth/`.
- **Out of Scope:** Event listing/search/admin forms (`frontend-events`), booking history/cancel (`frontend-bookings`).

## 4. Functional Requirements
- `FR-015`: Registration and login forms.
- `NFR-003`: React + TypeScript + Tailwind CSS SPA.
- `NFR-004`: Responsive layout, loading/error states, consistent design system.

## 5. Business Rules
- Unauthenticated users accessing protected routes are redirected to `/login`.
- Non-admin users accessing `/admin/*` are redirected or shown a 403 unauthorized view.
- Expired/401 API responses clear stale session and redirect to `/login`.

## 6. Dependencies
- Backend `auth` API (`POST /api/auth/register`, `POST /api/auth/login`).
- `react-router-dom`, `@tanstack/react-query`, `react-hook-form`, `zod`.

## 7. Database Entities and Relationships
- N/A (Frontend; consumes `User` DTO `{ id, name, email, role }`).

## 8. API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`

## 9. Frontend Responsibilities
- Render responsive navbar with role-aware links (Events, My Bookings, Admin Dashboard when `role === 'admin'`, Logout).
- Handle form validation errors and backend API error messages cleanly.

## 10. Validation Rules
- Registration: `name` >= 2 chars, valid `email`, `password` >= 8 chars.
- Login: valid `email`, non-empty `password`.

## 11. Error Handling
- Map HTTP error responses (`{ message, errors }`) into user-friendly inline form or banner alerts.

## 12. Security Considerations
- Never store raw passwords in state/storage.
- Attach `Authorization: Bearer <token>` header only to configured API base URL.

## 13. Unit Testing Requirements
- Registration & Login form validation and submission tests (Vitest + RTL).
- `ProtectedRoute` and `AdminRoute` guard tests.

## 14. Integration Testing Requirements
- Tested with mocked API in component tests and real backend in Playwright E2E tests.

## 15. Acceptance Criteria
- Users can register, log in, persist session across refresh, log out, and route guards enforce auth/role boundaries.
