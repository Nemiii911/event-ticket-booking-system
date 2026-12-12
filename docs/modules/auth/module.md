# Module: `auth`

## 1. Module Overview
Handles user registration, authentication, password hashing, JWT issuance/verification, and role-based access control (`user` vs `admin`).

## 2. Responsibilities
- Register new users with email, name, and hashed password.
- Authenticate existing users and issue signed JWTs.
- Provide Express middleware to verify JWTs (`requireAuth`) and enforce admin privileges (`requireAdmin`).
- Provide an idempotent admin seeding mechanism for local development, UAT, and testing.

## 3. Scope and Boundaries
- **In Scope:** `User` model, `UserRepository`, `AuthService`, `AuthController`, `auth.routes.ts`, `auth.middleware.ts`, `auth.validators.ts`, `admin.seed.ts`.
- **Out of Scope:** Event management, booking logic, OAuth/SSO, password reset emails (not requested in PDF).

## 4. Functional Requirements
- `FR-001`: `POST /api/auth/register`
- `FR-002`: `POST /api/auth/login`
- `FR-003`: JWT authentication on protected endpoints
- `FR-004`: Admin-only authorization on admin endpoints
- `NFR-007`: Password security, input validation, RBAC

## 5. Business Rules
- Emails must be unique (case-insensitive, normalized to lowercase).
- Public registration always assigns role `'user'` (prevents privilege escalation).
- Passwords must never be returned in API responses or logs.

## 6. Dependencies
- `infrastructure` (MongoDB connection, error handler, config/env, `bcrypt`/`bcryptjs`, `jsonwebtoken`, `zod`).

## 7. Database Entities and Relationships
- **User (`users` collection):**
  - `_id`: ObjectId
  - `name`: string (required, trimmed)
  - `email`: string (required, unique, lowercase, indexed)
  - `passwordHash`: string (required, excluded by default from JSON serialization)
  - `role`: `'user' | 'admin'` (default: `'user'`)
  - `createdAt`, `updatedAt`: Date

## 8. API Endpoints
- `POST /api/auth/register` — Body: `{ name, email, password }` -> `201 Created` `{ user: { id, name, email, role }, token }`
- `POST /api/auth/login` — Body: `{ email, password }` -> `200 OK` `{ user: { id, name, email, role }, token }`

## 9. Frontend Responsibilities
- Consumed by `frontend-shell` for `/register` and `/login` forms, token storage, and role-based UI rendering.

## 10. Validation Rules
- `name`: non-empty string (2–100 chars).
- `email`: valid email format.
- `password`: minimum 8 characters (trimmed/validated).

## 11. Error Handling
- `400 Bad Request`: Zod validation failure.
- `401 Unauthorized`: Invalid credentials, missing/expired/invalid JWT.
- `403 Forbidden`: Authenticated user lacks `'admin'` role.
- `409 Conflict`: Email already registered.

## 12. Security Considerations
- Hash passwords with `bcryptjs` (cost factor >= 10).
- Sign JWTs with `JWT_SECRET` and bounded expiration (`JWT_EXPIRES_IN`, e.g., `24h`).
- Strip `passwordHash` in DTOs/serializers.
- Constant-time password comparison via `bcrypt.compare`.

## 13. Unit Testing Requirements
- Password hashing and comparison utility tests.
- JWT sign/verify helper tests (valid, expired, tampered).
- `AuthService` unit tests (register duplicate email, login wrong password).
- `requireAuth` and `requireAdmin` middleware unit tests.

## 14. Integration Testing Requirements
- `POST /api/auth/register` against real MongoDB (201 success, 409 duplicate, 400 invalid).
- `POST /api/auth/login` against real MongoDB (200 with JWT, 401 wrong password/email).
- Protected route access with missing/invalid/valid/non-admin JWTs.

## 15. Acceptance Criteria
- Users can register and log in; JWTs secure protected routes; non-admins receive `403` on admin endpoints; all unit & integration tests pass.
