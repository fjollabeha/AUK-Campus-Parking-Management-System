# AUK Campus Parking Management System — Part 2 Requirements and Scope

**Course:** SWEN 383 — Software Design Principles and Patterns

**Team:** Enisi me Bijat

**Prepared by:** Enis Popovic — Person 1, Application Foundation & Requirements
**Status:** Part 2 implementation baseline; integration is shared among four members.

## 1. Project overview

The application helps students and staff reserve campus parking spaces for a selected period. Security personnel verify actual arrival and departure, while administrators manage the parking system. The system records availability and a **simulated €1 deposit**; it does not charge money.

Part 1 defined the behavior and UML diagrams. Part 2 converts those designs into a working Node.js application and tests. The app uses the existing reservation domain/service from Person 3, while the remaining parking-space/domain refinements and administrator/security operations are integrated by the other members.

## 2. Users and access rules

| Operation | Student | Staff | Security | Administrator |
| --- | :---: | :---: | :---: | :---: |
| Sign in / view own account | ✓ | ✓ | ✓ | ✓ |
| View recorded parking information | ✓ | ✓ | ✓ | ✓ |
| Create a parking reservation | ✓ | ✓ | — | — |
| View own reservations | ✓ | ✓ | — | — |
| View all reservations for operations | — | — | ✓ | ✓ |
| Cancel own reservation before check-in | ✓ | ✓ | — | — |
| Cancel any eligible reservation | — | — | — | ✓ |
| Confirm arrival and departure | — | — | ✓ | — |
| Create/remove user accounts | — | — | — | ✓ |
| Manage parking availability / operating hours | — | — | — | ✓ |

The **server checks permissions** for every protected operation. Hiding a button in the website is only a convenience; it does not replace authorization. A student cannot impersonate another user by changing a request's `userId`.

Authentication for this class prototype uses an assigned ID and a password with a salted `scrypt` hash, temporary server-side sessions, and HTTP-only cookies. This is **not integrated with AUK's real sign-in system**. Demo accounts are for local classroom use only.

## 3. Agreed Part 1 business rules, preserved in Part 2

1. Reservations must have a start before the end and last **at most 6 hours**.
2. Reservations can start now or up to **24 hours ahead**.
3. Each student or staff member can have **one open reservation** (Reserved or Checked In).
4. Two active reservations cannot overlap for the same space.
5. Reservations must respect administrator-configured operating hours.
6. Recorded occupancy and out-of-service restrictions must prevent booking.
7. A successful reservation records a **virtual €1 deposit**.
8. Cancellation before the start refunds the deposit; late cancellation before check-in retains it.
9. Arrival requires security confirmation within a **10-minute grace period**.
10. An unconfirmed arrival after the grace period becomes a no-show and the virtual deposit is retained.
11. A checked-in space stays occupied until security confirms departure, even past scheduled end.
12. Students and staff can manage only their own reservations. Administrators can perform authorized exceptional actions.

## 4. Part 2 implementation status

| Requirement area | Status | Responsibility / evidence |
| --- | --- | --- |
| Project setup and run commands | **Implemented** | Person 1: `package.json`, `npm start`, `npm test` |
| University/assigned-ID login and password checking | **Implemented as prototype** | Person 1: `src/auth/AuthService.js` |
| Four roles and role-based permission checks | **Implemented** | Person 1: `src/auth/roles.js`, `src/app.js` |
| Personal reservation privacy and no role escalation | **Implemented** | Person 1: server checks and API tests |
| Basic web interface / user account management | **Implemented** | Person 1: `public/` and authenticated administrator routes |
| Reservation duration, advance booking, limit, conflicts | **Implemented in existing domain service** | Person 3: `ReservationService` and reservation tests |
| Cancellation and virtual deposit at cancellation | **Implemented in existing domain service** | Person 3: status transitions and tests |
| User, Vehicle, ParkingSpace, DepositRecord domain objects / final UML | **To integrate** | Person 2 |
| Out-of-service space checks and administrator-configured hours | **To integrate** | Person 4, using Person 2's space model and operating hours |
| Security actions and deposit refund upon arrival | **Partially integrated** | Person 1 supplies protected check-in/out API; Person 4 completes grace, occupancy, refund handling |
| Automatic no-show scheduler | **To integrate** | Existing manual `markNoShow()` exists; Person 4 provides automated timing |
| Persistence and concurrent double-booking protection | **Prototype limitation** | Repository is currently in-memory; production database/transactions are future work |

**Important:** A successful request to create a reservation is not yet proof that a physical parking space exists or is open. The shared team must integrate the space repository, occupancy checks, and administrative closures before describing the entire application as fully complete.

## 5. Architecture and design

The application uses CommonJS modules and Node.js built-in APIs. No third-party dependencies are required.

- **Browser (`public/`)** — shows login, account information, reservations, and authorized buttons.
- **HTTP routes (`src/app.js`)** — receive requests and enforce authentication and permissions.
- **Authentication (`src/auth/`)** — stores demo users, verifies salted password hashes, and manages sessions.
- **ReservationService (Person 3)** — validates bookings and executes reservation operations.
- **ReservationRepository (Person 3)** — keeps reservation records in memory for the prototype.
- **Domain classes and State classes** — model reservations and status changes; Person 2 refines UML against the implementation.

**SOLID / GRASP links:** Single Responsibility separates login, authorization, routing, and reservation rules. Information Expert keeps booking validation with `ReservationService`. Low Coupling is supported because the web layer receives `AuthService` and `ReservationService` through dependency injection in `createApp()` rather than creating them itself.

## 6. Scope boundaries

**In scope:** local prototype web UI, students/staff reservations, four roles, server-side access control, cancellation, recorded reservation statuses, virtual deposits, security verification, administrator management, operating-hour configuration, and team tests.

**Out of scope:** real money or payment gateways, physical sensors, automatic number-plate recognition, parking gates, GPS tracking, university single sign-on integration, native mobile apps, and a production cloud deployment.

## 7. Team integration checklist

- [x] Person 1 — working Node.js project, auth, roles, permission tests, updated scope/report.
- [ ] Person 2 — finalize domain objects and update class diagram to match code.
- [x] Person 3 — repository, reservation/cancellation service, state classes, tests (already present in shared branch).
- [ ] Person 4 — finish admin operating hours/space restrictions, security occupancy and deposit rules, no-show timing.
- [ ] Team — rerun `npm test`, manually test each role, compare diagrams with final code, and assemble one PDF.

The checklist records repository integration status at the time this section was prepared; it is not a claim that other members' unmerged work is incomplete.
