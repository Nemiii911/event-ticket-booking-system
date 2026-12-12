# WI-010: Frontend App Shell, Auth Context & Login/Register UI

- **Work Item ID:** WI-010
- **Title:** Frontend App Shell, Auth Context & Login/Register UI
- **Objective:** Build the SPA shell, Tailwind design system components, `apiClient`, `AuthContext`, `ProtectedRoute`, `AdminRoute`, and `/login` & `/register` pages.
- **Module:** `frontend-shell`
- **Requirement References:** `FR-015`, `NFR-003`, `NFR-004`
- **Scope:** Auth state management, JWT persistence, navigation bar, registration & login forms with React Hook Form + Zod.
- **Out of Scope:** Events dashboard (`WI-011`), My Bookings (`WI-013`), Admin CRUD (`WI-014`).
- **Dependencies:** WI-001, WI-004
- **Technical Approach:** TDD with Vitest + React Testing Library; configure TanStack Query `QueryClientProvider` and `BrowserRouter`.
- **Backend Changes:** None.
- **Frontend Changes:** `services/apiClient.ts`, `hooks/useAuth.tsx`, `components/ui/*`, `components/Navbar.tsx`, `routes/ProtectedRoute.tsx`, `routes/AdminRoute.tsx`, `modules/auth/LoginPage.tsx`, `RegisterPage.tsx`.
- **Database Changes:** None.
- **API Contracts:** Consumes `POST /api/auth/register` and `POST /api/auth/login`.
- **Business Rules:** Redirect unauthenticated users to `/login`; hide/block admin routes for non-admins.
- **Edge Cases:** Invalid email/short password inline errors, API 401/409 error banners, token cleared on 401.
- **Test Scenarios:**
  1. Register form validates inputs and submits to `/api/auth/register`.
  2. Login form validates inputs, stores token, and redirects to dashboard.
  3. `ProtectedRoute` redirects unauthenticated user to `/login`.
  4. `AdminRoute` blocks non-admin user.
- **Acceptance Criteria:** All component/unit tests pass, TypeScript & lint clean.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-010/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, screenshots, `implementation-notes.md`.
