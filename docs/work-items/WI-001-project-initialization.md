# WI-001: Project Initialization & Tooling

- **Work Item ID:** WI-001
- **Title:** Project Initialization & Tooling
- **Objective:** Initialize fresh Git repository, monorepo structure (`backend/`, `frontend/`, `docs/`, `evidence/`, `prompts/`, `scripts/`), TypeScript, ESLint, Prettier, Vitest, and Express/React skeletons.
- **Module:** `infrastructure`
- **Requirement References:** `NFR-001`, `NFR-003`, `NFR-005`, `PR-001`, `PR-002`, `PR-003`
- **Scope:** Root `package.json`, `.gitignore`, `backend/package.json`, `frontend/package.json`, TS configs, ESLint/Prettier, Express `app.ts` with `GET /api/health` (stubbed DB status until WI-002), React+Vite+Tailwind setup.
- **Out of Scope:** MongoDB connection (WI-002), auth/events/bookings business logic.
- **Dependencies:** None.
- **Technical Approach:** Initialize `git init` with `main` branch; configure npm workspaces or root scripts; write initial health check test (RED -> GREEN).
- **Backend Changes:** `backend/src/app.ts`, `backend/src/shared/errors/AppError.ts`, `backend/src/middleware/errorHandler.ts`, `backend/tests/health.test.ts`.
- **Frontend Changes:** `frontend/index.html`, `frontend/src/App.tsx`, `frontend/src/index.css` (Tailwind), `frontend/tests/App.test.tsx`.
- **Database Changes:** None.
- **API Contracts:** `GET /api/health` -> `200 OK` `{ status: 'ok' }`
- **Business Rules:** None.
- **Edge Cases:** Unknown route -> `404` JSON error via global error handler.
- **Test Scenarios:**
  1. `GET /api/health` returns 200 OK.
  2. Unknown route returns 404 JSON error.
  3. Frontend `App` renders without crashing.
- **Acceptance Criteria:** `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` pass in both `backend/` and `frontend/`.
- **Definition of Done:** Tests written first (RED), implemented (GREEN), refactored, evidence saved in `evidence/WI-001/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, lint/typecheck output, `implementation-notes.md`.
