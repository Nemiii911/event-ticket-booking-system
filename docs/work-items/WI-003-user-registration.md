# WI-003: User Registration

- **Work Item ID:** WI-003
- **Title:** User Registration
- **Objective:** Implement `User` model, `UserRepository`, `AuthService.register`, and `POST /api/auth/register` with password hashing and Zod validation.
- **Module:** `auth`
- **Requirement References:** `FR-001`, `NFR-007`
- **Scope:** User schema, unique email index, password hashing (`bcryptjs`), registration endpoint returning safe user DTO + JWT.
- **Out of Scope:** Login endpoint, auth middleware (`WI-004`).
- **Dependencies:** WI-002
- **Technical Approach:** TDD unit tests for `AuthService.register` & Zod schema, Supertest integration tests against real MongoDB.
- **Backend Changes:** `modules/auth/user.model.ts`, `user.repository.ts`, `auth.validators.ts`, `auth.service.ts`, `auth.controller.ts`, `auth.routes.ts`.
- **Frontend Changes:** None.
- **Database Changes:** `users` collection with unique `email` index.
- **API Contracts:** `POST /api/auth/register` `{ name, email, password }` -> `201 Created` `{ user: { id, name, email, role: 'user' }, token }`
- **Business Rules:** Public registration always assigns `role: 'user'`; duplicate email rejected with `409 Conflict`.
- **Edge Cases:** Case-insensitive duplicate email (`Test@Example.com` vs `test@example.com`), password < 8 chars, missing fields.
- **Test Scenarios:**
  1. Valid registration creates user with hashed password (not plaintext) and returns 201 + token.
  2. Duplicate email returns 409 Conflict.
  3. Invalid email/short password/missing name returns 400 Bad Request.
  4. Supplying `role: 'admin'` in body is ignored; user is created as `'user'`.
- **Acceptance Criteria:** All unit and real-DB integration tests pass.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-003/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, API response examples, `implementation-notes.md`.
