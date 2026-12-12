# Module: `infrastructure`

## 1. Module Overview
Provides foundational workspace setup, database connectivity, global Express middleware, environment configuration, testing harnesses, release automation, and final delivery verification.

## 2. Responsibilities
- Initialize monorepo structure (`backend/`, `frontend/`, `docs/`, `evidence/`, `prompts/`, `scripts/`).
- Configure TypeScript, ESLint, Prettier, Vitest, Supertest, React Testing Library, and Playwright.
- Manage MongoDB connection lifecycle (`connectDB`, `disconnectDB`, health check `GET /api/health`).
- Provide centralized error-handling middleware and typed `AppError` hierarchy.
- Provide `scripts/release-to-production.sh` supporting `--dry-run` and safe UAT-to-production merges.

## 3. Scope and Boundaries
- **In Scope:** Root config, `backend/src/config/`, `backend/src/middleware/`, `backend/src/shared/`, `scripts/`, E2E test suite, `README.md`, `FINAL_PROJECT_REPORT.md`.
- **Out of Scope:** Domain-specific business rules (`auth`, `events`, `bookings`).

## 4. Functional Requirements
- `NFR-001`, `NFR-002`, `NFR-003`, `NFR-005`
- `PR-001` through `PR-008`

## 5. Business Rules
- Fail fast on missing required environment variables (`MONGODB_URI`, `JWT_SECRET`) in non-test or misconfigured environments.
- Never use in-memory JS mock databases for integration tests; connect to real MongoDB.
- Release script must never force-push, never silently discard changes, and must preserve `README.md`, `prompts/`, test reports, and screenshots.

## 6. Dependencies
- Node.js, MongoDB, Express, Mongoose, Zod, Vitest, Playwright.

## 7. Database Entities and Relationships
- Manages Mongoose connection pool and indexes synchronization.

## 8. API Endpoints
- `GET /api/health` — Returns `{ status: 'ok', database: 'connected' | 'disconnected' }`.

## 9. Frontend Responsibilities
- Vite + Tailwind CSS + TypeScript build pipeline and Playwright E2E test runner.

## 10. Validation Rules
- Environment schema validated via Zod at startup.

## 11. Error Handling
- Global Express error middleware maps `AppError`, `ZodError`, Mongoose `ValidationError`, Mongoose duplicate key (`11000`), and `CastError` into consistent JSON responses `{ status: 'error', message, code?, details? }`.

## 12. Security Considerations
- `helmet` security headers, `cors` origin configuration, `express.json` payload size limit, no stack traces leaked in production.

## 13. Unit Testing Requirements
- `AppError` and global error handler unit tests.
- Environment config validation tests.

## 14. Integration Testing Requirements
- `GET /api/health` with real MongoDB connection.
- Full-stack Playwright E2E suite.

## 15. Acceptance Criteria
- Backend & frontend build, lint, type-check, unit/integration/E2E tests pass, release script verified, and all assessment deliverables complete.
