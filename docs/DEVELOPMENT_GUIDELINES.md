# Development Guidelines

## 1. Test-Driven Development (TDD) — Mandatory
Every work item MUST follow the **Red-Green-Refactor** cycle:
1. **RED:** Read the work item and acceptance criteria. Write failing unit/integration/component tests before any implementation code. Run the tests, confirm they fail for the expected reason, and save the output to `evidence/<WI-ID>/red-phase.txt`.
2. **GREEN:** Write the minimum clean implementation to make the new tests pass. Run the new tests plus all regression tests and save the output to `evidence/<WI-ID>/green-phase.txt`.
3. **REFACTOR:** Improve structure, apply SOLID principles, remove duplication, and improve naming while keeping all tests green.

**Prohibited Practices:**
- Writing implementation before tests.
- Deleting or weakening failing tests.
- Mocking MongoDB in integration tests (integration tests must run against a real MongoDB instance).

## 2. Clean Code & SOLID Principles
- **Single Responsibility:** Controllers handle HTTP translation only; Services contain business logic; Repositories encapsulate Mongoose queries.
- **Open/Closed & Dependency Inversion:** Services depend on repository/utility abstractions injected via constructors (enabling clean unit testing without DB coupling).
- **DRY & Guard Clauses:** Extract shared helpers rather than duplicating validation or error-mapping logic; use early returns to keep nesting shallow.

## 3. Git & Branching Workflow
- **Permanent Branches:** `main` (UAT), `release` (Production).
- **Work Item Branches:** `feature/WI-XXX-short-description` branched from the latest `main`.
- **Merge Gate:** Only merge into `main` after Red/Green evidence, regression tests, ESLint, and TypeScript checks pass.
- **Conventional Commits + Mandatory AI Co-Author Trailer:**
  Every AI-assisted commit must follow Conventional Commits and end with **two empty lines** followed by the co-author trailer:
  ```text
  feat(auth): implement user registration endpoint

  Implemented User model, repository, service, and controller using TDD.


  Co-authored-by: Antigravity <antigravity@users.noreply.github.com>
  ```

## 4. Evidence & Assessment Deliverables
- Every work item records its execution evidence under `evidence/<WI-ID>/` (`red-phase.txt`, `green-phase.txt`, `implementation-notes.md`, plus API responses/screenshots/coverage where applicable).
- `prompts/` preserves the complete, unedited AI conversation history.
- `README.md` includes setup/run/test instructions, screenshots, and the mandatory `My AI Usage` section.
