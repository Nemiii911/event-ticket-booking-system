# Work Item Index

## Summary Table

| ID | Title | Module | Dependencies | Sequence | Branch Name | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| WI-001 | Project Initialization & Tooling | `infrastructure` | None | 1 | `feature/WI-001-project-setup` | Completed |
| WI-002 | MongoDB Database Setup & Configuration | `infrastructure` | WI-001 | 2 | `feature/WI-002-database-setup` | Completed |
| WI-003 | User Registration | `auth` | WI-002 | 3 | `feature/WI-003-user-registration` | Completed |
| WI-004 | User Login, JWT Middleware & RBAC | `auth` | WI-003 | 4 | `feature/WI-004-user-login-and-jwt` | Completed |
| WI-005 | Event Creation & Unique Event Code | `events` | WI-004 | 5 | `feature/WI-005-event-creation` | Completed |
| WI-006 | Event Listing & Multi-Criteria Search | `events` | WI-005 | 6 | `feature/WI-006-event-search` | Completed |
| WI-007 | Event Update, Delete & Add Seats | `events` | WI-005 | 7 | `feature/WI-007-event-management` | Completed |
| WI-008 | Ticket Booking & Concurrency Control | `bookings` | WI-004, WI-005 | 8 | `feature/WI-008-ticket-booking` | Completed |
| WI-009 | Booking History & Cancellation | `bookings` | WI-008 | 9 | `feature/WI-009-booking-cancellation` | Completed |
| WI-010 | Frontend App Shell, Auth Context & Login/Register UI | `frontend-shell` | WI-001, WI-004 | 10 | `feature/WI-010-frontend-auth` | Completed |
| WI-011 | Frontend Upcoming Events Dashboard & Search/Filter | `frontend-events` | WI-006, WI-010 | 11 | `feature/WI-011-frontend-events` | Completed |
| WI-012 | Frontend Ticket Booking Flow | `frontend-events` | WI-008, WI-011 | 12 | `feature/WI-012-frontend-booking` | Completed |
| WI-013 | Frontend My Bookings & Cancellation UI | `frontend-bookings` | WI-009, WI-010 | 13 | `feature/WI-013-frontend-my-bookings` | Completed |
| WI-014 | Frontend Admin Event Management UI | `frontend-events` | WI-007, WI-011 | 14 | `feature/WI-014-frontend-admin` | Completed |
| WI-015 | E2E Tests, Release Script & Final Delivery Artifacts | `infrastructure` | WI-012, WI-013, WI-014 | 15 | `feature/WI-015-e2e-and-delivery` | Completed |

## Dependency Graph

```mermaid
flowchart TD
    WI001["WI-001: Project Init"] --> WI002["WI-002: Database Setup"]
    WI002 --> WI003["WI-003: User Registration"]
    WI003 --> WI004["WI-004: Login, JWT & RBAC"]

    WI004 --> WI005["WI-005: Event Creation"]
    WI005 --> WI006["WI-006: Event List & Search"]
    WI005 --> WI007["WI-007: Event Update/Delete/Seats"]

    WI004 --> WI008["WI-008: Ticket Booking & Concurrency"]
    WI005 --> WI008
    WI008 --> WI009["WI-009: Booking History & Cancel"]

    WI001 --> WI010["WI-010: Frontend Shell & Auth UI"]
    WI004 --> WI010

    WI006 --> WI011["WI-011: Frontend Events & Search"]
    WI010 --> WI011

    WI008 --> WI012["WI-012: Frontend Booking Flow"]
    WI011 --> WI012

    WI009 --> WI013["WI-013: Frontend My Bookings"]
    WI010 --> WI013

    WI007 --> WI014["WI-014: Frontend Admin UI"]
    WI011 --> WI014

    WI012 --> WI015["WI-015: E2E & Delivery"]
    WI013 --> WI015
    WI014 --> WI015
```
