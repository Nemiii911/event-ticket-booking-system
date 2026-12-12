# WI-004: User Login, JWT Middleware & RBAC

- **Work Item ID:** WI-004
- **Title:** User Login, JWT Middleware & RBAC
- **Objective:** Implement `POST /api/auth/login`, `requireAuth` JWT middleware, `requireAdmin` RBAC middleware, and idempotent admin seed script.
- **Module:** `auth`
- **Requirement References:** `FR-002`, `FR-003`, `FR-004`, `NFR-007`
- **Scope:** Login endpoint, JWT signing/verification, `requireAuth`, `requireAdmin`, `seedAdmin` helper/script.
- **Out of Scope:** Frontend login UI (`WI-010`).
- **Dependencies:** WI-003
- **Technical Approach:** Write unit tests for JWT & middleware, integration tests for login and protected/admin route guards.
- **Backend Changes:** Extend `auth.service.ts`, `auth.controller.ts`, `auth.routes.ts`, `auth.validators.ts`; add `middleware/auth.middleware.ts`, `shared/utils/jwt.ts`, `scripts/seedAdmin.ts`.
- **Frontend Changes:** None.
- **Database Changes:** None (uses `users` collection).
- **API Contracts:** `POST /api/auth/login` `{ email, password }` -> `200 OK` `{ user: { id, name, email, role }, token }`
- **Business Rules:** Invalid credentials return `401`; missing/invalid/expired JWT returns `401`; non-admin on admin route returns `403`.
- **Edge Cases:** Wrong password, non-existent email, malformed `Authorization` header, expired JWT.
- **Test Scenarios:**
  1. Valid login returns 200 + JWT + user DTO without `passwordHash`.
  2. Wrong password or unknown email returns 401.
  3. `requireAuth` rejects missing/invalid/expired token (401) and attaches `req.user` on valid token.
  4. `requireAdmin` rejects `'user'` role (403) and allows `'admin'` role.
- **Acceptance Criteria:** Login, JWT auth, and RBAC pass all unit & integration tests.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-004/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, API response examples, `implementation-notes.md`.
