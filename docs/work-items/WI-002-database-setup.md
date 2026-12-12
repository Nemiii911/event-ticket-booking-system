# WI-002: MongoDB Database Setup & Configuration

- **Work Item ID:** WI-002
- **Title:** MongoDB Database Setup & Configuration
- **Objective:** Configure Zod-validated environment config, real MongoDB connection via Mongoose, connection lifecycle management, and live database health check.
- **Module:** `infrastructure`
- **Requirement References:** `NFR-002`, `NFR-007`
- **Scope:** `backend/src/config/env.ts`, `backend/src/config/database.ts`, `GET /api/health` reporting real MongoDB connection state, integration test setup connecting to real MongoDB.
- **Out of Scope:** Domain models (`User`, `Event`, `Booking`).
- **Dependencies:** WI-001
- **Technical Approach:** Validate `MONGODB_URI`, `JWT_SECRET`, `PORT` with Zod; implement `connectDatabase` / `disconnectDatabase`; verify real MongoDB connectivity in integration tests.
- **Backend Changes:** `config/env.ts`, `config/database.ts`, update `app.ts` health endpoint, `tests/integration/db.test.ts`.
- **Frontend Changes:** None.
- **Database Changes:** MongoDB connection & test database isolation helper.
- **API Contracts:** `GET /api/health` -> `200 OK` `{ status: 'ok', database: 'connected' }`
- **Business Rules:** Fail fast on invalid env config; never use in-memory JS object mock DBs.
- **Edge Cases:** Invalid `MONGODB_URI` throws clear error; disconnect cleanly on shutdown.
- **Test Scenarios:**
  1. Env parser rejects missing `JWT_SECRET` or `MONGODB_URI`.
  2. `connectDatabase` connects to real MongoDB and `mongoose.connection.readyState === 1`.
  3. `GET /api/health` reports `database: 'connected'`.
- **Acceptance Criteria:** Real MongoDB integration test passes; health endpoint reflects live DB state.
- **Definition of Done:** TDD cycle complete, evidence in `evidence/WI-002/`, merged to `main`.
- **Evidence Requirements:** `red-phase.txt`, `green-phase.txt`, DB connection verification, `implementation-notes.md`.
