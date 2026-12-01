# Project Overview and Implementation — Person 1

**Author:** Enis Popovic

**Project:** AUK Campus Parking Management System
**Course:** SWEN 383 — Project Part 2

## Project overview

Our project is a campus parking reservation system for students and staff. Users can reserve parking for a specific time, view their reservations, and cancel when necessary. Security personnel confirm when a car arrives and leaves. Administrators manage users and parking resources. The project uses a **simulated €1 deposit**, not real payments.

Part 1 defined our requirements and diagrams. In Part 2, our team began turning that design into a working application. My responsibility was the **application foundation and requirements**.

## My implementation

I set up a basic Node.js web application with `npm start` to run it and `npm test` to test it. I implemented a simple browser interface and the login system. Four account roles are supported: student, staff, security, and administrator. A user signs in with an assigned ID and password. Passwords are stored as salted hashes, and the server keeps temporary login sessions.

I also implemented **role-based access control (RBAC)**. The server checks permissions before allowing actions. Students and staff can create reservations and view or cancel their own bookings. Security can view relevant bookings and confirm arrivals and departures. Administrators can view all reservations, cancel eligible bookings, and manage user accounts. A student cannot gain administrator rights by editing a request in the browser.

The foundation connects to the reservation service implemented by Person 3. That service validates important Part 1 rules: reservations last at most six hours, start within 24 hours, prevent overlaps, and allow only one open reservation per user. The virtual deposit and cancellation rules are also represented in the service.

## Design principles

I used **Single Responsibility Principle (SRP)** by separating authentication (`AuthService`), roles and permissions (`roles.js`), HTTP routing (`app.js`), and reservation logic (`ReservationService`). This separation makes the code easier to read and change. The web app also uses **GRASP Controller**: the HTTP layer receives user requests and directs them to the correct service. It does not contain the reservation rules itself.

## Testing and scope

My tests check successful/failed login, the permissions of all four roles, privacy between users, blocked unauthorized actions, and administrator account management. The original booking tests are also run with the same `npm test` command.

This is a **course prototype**, not a production parking service. User sessions and reservation records are currently kept in memory. The real university login system and physical parking hardware are out of scope. Other team members are responsible for completing the final domain model, parking-space availability and operating hours, no-show automation, and other administrator/security details before the team calls the whole application finished.

## Files contributed

- `package.json` — commands and project setup.
- `src/auth/roles.js` — four roles and their permissions.
- `src/auth/AuthService.js` — password checking, sessions, and account records.
- `src/app.js`, `src/server.js` — protected web routes and startup.
- `public/` — small web interface.
- `tests/AuthService.test.js`, `tests/AppAccess.test.js` — access-control tests.
- `docs/Project_Documentation/PART2_REQUIREMENTS_AND_SCOPE.md` — updated baseline and integration status.

**Summary:** My part provides a runnable starting point and makes sure every type of user has only the permissions required by the project rules.
