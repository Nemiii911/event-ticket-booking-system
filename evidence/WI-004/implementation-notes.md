# WI-004 Implementation Notes

- **Branch:** `feature/WI-004-user-login-and-jwt`
- **Summary:** Implemented `loginSchema`, `AuthService.login`, `POST /api/auth/login`, `requireAuth` and `requireAdmin` middleware, and idempotent `seedAdmin` helper.
- **TDD Evidence:**
  - `red-phase.txt`: `auth.login.test.ts` and `auth.middleware.test.ts` failed before implementation files existed.
  - `green-phase.txt`: All 16 backend tests (unit + real-MongoDB integration), ESLint, and TypeScript checks passed.
