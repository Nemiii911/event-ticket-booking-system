# Design Patterns

All patterns are selected pragmatically from [Refactoring.Guru](https://refactoring.guru/design-patterns) to solve concrete architectural problems without overengineering.

## 1. Repository Pattern
- **Problem Solved:** Coupling business services directly to Mongoose models scatters query logic, makes unit testing difficult, and leaks persistence details into services.
- **Why Selected:** Centralizes MongoDB queries, index-aware filters, and atomic `findOneAndUpdate` operations behind clean TypeScript interfaces.
- **Modules Used:** `auth`, `events`, `bookings`.
- **Implementation Locations:**
  - `backend/src/modules/auth/user.repository.ts`
  - `backend/src/modules/events/event.repository.ts`
  - `backend/src/modules/bookings/booking.repository.ts`
- **Alternatives Considered:** Active Record (calling Mongoose models directly in services/controllers). Rejected because it violates separation of concerns and complicates unit testing.
- **Trade-offs:** Slightly more boilerplate per entity, outweighed by testability and centralized atomic update logic.

## 2. Dependency Injection (Constructor Injection)
- **Problem Solved:** Hard-coding repository instances inside services prevents isolated unit testing of business rules.
- **Why Selected:** Passing repositories into `AuthService`, `EventService`, and `BookingService` constructors allows fast unit tests with lightweight stubs while wiring real Mongoose repositories in production.
- **Modules Used:** `auth`, `events`, `bookings`.
- **Implementation Locations:** `*.service.ts` and `*.routes.ts` composition root.
- **Alternatives Considered:** Heavy IoC container (e.g., `inversify`, `tsyringe`). Rejected to avoid unnecessary dependencies and decorator boilerplate.
- **Trade-offs:** Manual wiring in route files, which is simple and explicit for a 3-module monolith.

## 3. Strategy Pattern (Event Search Query Builder)
- **Problem Solved:** `GET /api/events/search` supports 5 optional filter dimensions (`name`, `venue`, `category`, date range, price range) that can be combined arbitrarily.
- **Why Selected:** Mapping each filter criterion to an isolated predicate builder avoids tangled `if/else` chains in `EventRepository` and makes adding/testing criteria uniform.
- **Modules Used:** `events`.
- **Implementation Location:** `backend/src/modules/events/event.query-builder.ts` (or helper in `event.repository.ts`).
- **Alternatives Considered:** Monolithic conditional block building a raw Mongo filter object.
- **Trade-offs:** Minimal overhead; cleanly testable per filter criterion.

## 4. Factory Method / Error Factory (`AppError`)
- **Problem Solved:** Consistent HTTP status codes and structured JSON error payloads across all modules without duplicating `res.status(...).json(...)` in controllers.
- **Why Selected:** Typed factory helpers (`AppError.badRequest`, `AppError.unauthorized`, `AppError.forbidden`, `AppError.notFound`, `AppError.conflict`) standardize domain errors handled by the global Express `errorHandler`.
- **Modules Used:** `infrastructure`, `auth`, `events`, `bookings`.
- **Implementation Location:** `backend/src/shared/errors/AppError.ts`.
- **Alternatives Considered:** Throwing generic `Error` or returning error objects manually from every controller.
- **Trade-offs:** Clean, uniform error handling with zero duplication.

## 5. Facade Pattern (Frontend API Client & Query Hooks)
- **Problem Solved:** Components should not deal with raw `fetch` headers, JWT injection, 401 token cleanup, or TanStack Query cache keys directly.
- **Why Selected:** `apiClient` + domain hooks (`useEvents`, `useBookTickets`, `useMyBookings`) provide a simple, cohesive interface to React components.
- **Modules Used:** `frontend-shell`, `frontend-events`, `frontend-bookings`.
- **Implementation Locations:** `frontend/src/services/apiClient.ts`, `frontend/src/modules/*/hooks/`.
- **Alternatives Considered:** Calling `fetch` directly inside components. Rejected due to duplicated auth headers and error handling.
- **Trade-offs:** Clean component code and centralized cache invalidation.
