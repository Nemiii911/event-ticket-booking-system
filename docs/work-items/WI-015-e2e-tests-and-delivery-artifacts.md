# WI-015: E2E Tests, Release Script & Final Delivery Artifacts

- **Work Item ID:** WI-015
- **Title:** E2E Tests, Release Script & Final Delivery Artifacts
- **Objective:** Implement Playwright end-to-end tests against live backend+MongoDB+frontend, create `scripts/release-to-production.sh`, capture application screenshots, generate test/coverage reports, complete `README.md` (with `My AI Usage`), populate `prompts/`, and generate `docs/FINAL_PROJECT_REPORT.md`.
- **Module:** `infrastructure`
- **Requirement References:** `NFR-004`, `PR-004`, `PR-005`, `PR-006`, `PR-007`, `PR-008`
- **Scope:** Playwright E2E suite, `scripts/release-to-production.sh`, screenshots, `README.md`, `prompts/`, `FINAL_PROJECT_REPORT.md`, `release` branch merge, verified `.bundle` (if requested).
- **Out of Scope:** New application features.
- **Dependencies:** WI-012, WI-013, WI-014
- **Technical Approach:** Run full backend + frontend + Playwright E2E suite; capture real screenshots during E2E or live session; verify release script with `--dry-run` and real merge to `release`.
- **Backend Changes:** None.
- **Frontend Changes:** `frontend/e2e/*.spec.ts`, `playwright.config.ts`.
- **Database Changes:** Seed script for E2E.
- **API Contracts:** Full-stack verification of all endpoints.
- **Business Rules:** Preserve all mandatory assessment deliverables (`README.md`, `prompts/`, test reports, screenshots) on `release` branch.
- **Edge Cases:** Release script dirty working tree check, dry-run mode, missing branch check.
- **Test Scenarios:**
  1. E2E: Register -> Login -> Search/Filter -> Book tickets -> Verify seats decreased -> My Bookings -> Cancel -> Verify seats restored.
  2. E2E: Admin Login -> Create Event -> Add Seats -> Update Event -> Delete Event.
  3. Release script `--dry-run` passes cleanly without modifying branches.
- **Acceptance Criteria:** All unit, integration, and E2E tests pass; lint, typecheck, and production builds pass; all assessment deliverables verified.
- **Definition of Done:** Evidence in `evidence/WI-015/`, `main` merged to `release` via release script, `FINAL_PROJECT_REPORT.md` complete.
- **Evidence Requirements:** E2E test report, coverage reports, screenshots, release script output, `implementation-notes.md`.
