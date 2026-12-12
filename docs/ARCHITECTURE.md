# System Architecture

## 1. High-Level Architecture
The Event Ticket Booking System is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) application written in **TypeScript**, structured as a clean monorepo:

```text
+-----------------------+       HTTPS / REST JSON        +------------------------+       Mongoose ODM       +------------------+
|  React + Vite SPA     |  <-------------------------->  |  Express.js REST API   |  <-------------------->  |     MongoDB      |
|  (Tailwind, TanStack) |     JWT Bearer Auth + Zod      |  (TypeScript, Zod)     |    Atomic Ops / ACID     |  (Persistent DB) |
+-----------------------+                                +------------------------+                          +------------------+
```

## 2. Backend Architecture (Layered Modular Monolith)
Each backend domain (`auth`, `events`, `bookings`) lives under `backend/src/modules/<module>/` and follows strict separation of concerns:

- **Routes (`*.routes.ts`):** Bind HTTP paths/methods to middleware and controller handlers.
- **Validators (`*.validators.ts`):** Zod schemas validating `req.body`, `req.params`, and `req.query`.
- **Controllers (`*.controller.ts`):** Thin HTTP adapters; extract validated inputs + `req.user`, invoke service, return HTTP status + JSON. Zero business logic.
- **Services (`*.service.ts`):** Pure business logic, orchestration, business-rule enforcement (`BR-001`..`BR-006`).
- **Repositories (`*.repository.ts`):** Encapsulate all Mongoose queries and atomic updates; no Mongoose calls leak into controllers.
- **Models (`*.model.ts`):** Mongoose schemas, indexes, and TypeScript document interfaces.
- **Middleware (`backend/src/middleware/`):** `requireAuth`, `requireAdmin`, `validateRequest`, `errorHandler`.

## 3. Frontend Architecture
The React SPA lives under `frontend/src/` and separates concerns across:
- **`routes/`:** Route definitions, `ProtectedRoute`, and `AdminRoute`.
- **`modules/`:** Feature modules (`auth`, `events`, `bookings`) containing feature-specific pages, components, forms, and TanStack Query hooks.
- **`components/`:** Shared, reusable Tailwind UI primitives (`Button`, `Input`, `Modal`, `Badge`, `Alert`, `Navbar`).
- **`services/`:** Centralized `apiClient` (fetch/axios wrapper with JWT injection and 401 handling).
- **`hooks/`:** Cross-cutting hooks (`useAuth`).

## 4. Database Architecture
Three MongoDB collections with explicit indexes:
1. **`users`**: `{ _id, name, email (unique), passwordHash, role ('user'|'admin'), createdAt, updatedAt }`
2. **`events`**: `{ _id, eventCode (unique), name, venue, category, dateTime (indexed), ticketPrice, seatsAvailable, createdBy -> users._id, createdAt, updatedAt }`
3. **`bookings`**: `{ _id, user -> users._id (indexed), event -> events._id (indexed), tickets, unitPrice, totalPrice, status ('confirmed'|'cancelled'), bookedAt, cancelledAt, createdAt, updatedAt }`

## 5. Module Interaction
- `auth` has no domain dependencies; exports `requireAuth` and `requireAdmin` middleware.
- `events` depends on `auth` middleware and exports `EventRepository` for atomic seat operations.
- `bookings` depends on `auth` middleware and `events` (`EventRepository`) to atomically decrement/increment seats and read event pricing/start time.

## 6. Authentication Flow
1. User submits `POST /api/auth/register` or `POST /api/auth/login`.
2. `AuthService` hashes/verifies password via `bcryptjs` and signs a JWT (`{ sub: userId, role, email }`).
3. SPA stores token and attaches `Authorization: Bearer <token>` on all protected requests.
4. `requireAuth` verifies JWT signature & expiry and attaches `req.user`.
5. `requireAdmin` checks `req.user.role === 'admin'`, returning `403` otherwise.

## 7. Booking Flow (Concurrency-Safe)
1. Client sends `POST /api/events/:id/book` with `{ tickets }`.
2. Zod validates `tickets` is an integer >= 1.
3. `BookingService` executes an **atomic conditional update** on `Event`:
   ```ts
   Event.findOneAndUpdate(
     {
       _id: eventId,
       dateTime: { $gt: new Date() },
       seatsAvailable: { $gte: tickets },
     },
     { $inc: { seatsAvailable: -tickets } },
     { new: true }
   )
   ```
   - Why atomic `findOneAndUpdate`? It guarantees zero overbooking even on standalone MongoDB instances without requiring a replica set, while remaining 100% atomic at the document level.
   - If `null` is returned, `BookingService` inspects the event to distinguish `404` (not found), `400` (past event), or `409` (insufficient seats).
4. `BookingService` creates the `Booking` document with `unitPrice = event.ticketPrice`, `totalPrice = event.ticketPrice * tickets`, `status = 'confirmed'`.
   - If `Booking.create` fails unexpectedly, a compensating `$inc: { seatsAvailable: tickets }` restores the seats.

## 8. Cancellation Flow
1. Client sends `POST /api/bookings/:id/cancel`.
2. `BookingService` fetches booking + associated event.
3. Validates:
   - Booking exists (`404` if not).
   - `booking.user === req.user.id` (`403` if not).
   - `event.dateTime > now` (`400` if event already started).
4. Atomically transitions booking status from `'confirmed'` to `'cancelled'`:
   ```ts
   Booking.findOneAndUpdate(
     { _id: bookingId, user: userId, status: 'confirmed' },
     { $set: { status: 'cancelled', cancelledAt: new Date() } },
     { new: true }
   )
   ```
   - If `null`, booking was already cancelled (`409 Conflict`) — prevents double-cancellation race conditions.
5. Atomically restores seats: `Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: booking.tickets } })`.

## 9. Error Handling & Security Architecture
- Global `errorHandler` middleware normalizes all errors into `{ status: 'error', message, code }`.
- Passwords hashed with `bcryptjs` (salt rounds >= 10).
- `helmet` HTTP headers, strict CORS, Zod input validation on every endpoint, and regex escaping on search inputs.
