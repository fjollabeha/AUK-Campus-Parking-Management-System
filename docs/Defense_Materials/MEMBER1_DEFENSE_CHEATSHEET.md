# Enis — Part 2 Defense Cheat Sheet

## Your 45-second introduction

"Our project helps students and staff reserve campus parking spaces while security confirms real arrivals and departures. Administrators manage the parking system. In Part 1, I wrote the project description and requirements. In Part 2, I implemented the application foundation: a Node.js app, login with assigned IDs and passwords, four user roles, role-based access control, and a basic browser interface. The server checks each user's permissions before allowing an action. I also added tests and updated the requirements to match the code. My foundation connects to the reservation work done by Person 3."

## Five things you must understand

1. **Authentication = Who are you?** Login checks the assigned ID and password.
2. **Authorization = What may you do?** The server checks your role before every protected action.
3. **RBAC = Role-Based Access Control.** Student and staff can book; security confirms arrival/departure; administrators manage accounts and operations.
4. **SRP = Single Responsibility Principle.** `AuthService` handles login, `roles.js` permissions, and `ReservationService` booking rules.
5. **GRASP Controller.** `app.js` receives a request and forwards work to the correct service. The HTTP route should not make booking decisions itself.

## Be ready to answer

**Q: Why can't a student become admin by changing the role in the browser?**
A: The server loads the role from the authenticated account. It does not accept the browser's claimed role. Protected actions return **403 Forbidden** if permissions are missing.

**Q: What is the difference between 401 and 403?**
A: **401** means the user is not logged in. **403** means they are logged in but their role cannot perform the operation.

**Q: Is the password kept as plain text?**
A: No. We save a salted `scrypt` password hash. This is a local prototype login, not the university's real SSO.

**Q: Why are there four roles?**
A: Students/staff reserve; security confirms actual occupancy; administrators manage accounts and system settings. Different duties need different permissions.

**Q: Can one student see or cancel another student's reservation?**
A: No. `/api/reservations` filters by logged-in user ID, and cancellation checks ownership on the server.

**Q: Does the app accept real payments?**
A: No. The €1 deposit is only simulated.

**Q: Does the booking service check all business rules already?**
A: It checks the six-hour limit, 24-hour window, one open booking, and overlapping reservations. Member 4 still has to integrate actual space closures, operating-hour changes, occupancy, deposit refund at check-in, and automated no-shows.

**Q: What changes for production?**
A: Replace demo accounts with real AUK authentication, persist users/sessions/reservations in a database, enforce database-level conflict protection, and use HTTPS. Our assignment is a prototype.

## Understand your teammates in one minute

| Person | Job | Example to say |
| --- | --- | --- |
| **1 — You** | Foundation, login, four roles, requirements | "I control who can use each function." |
| **2 — Domain + Class UML** | `User`, `Vehicle`, `ParkingSpace`, `Reservation`, `DepositRecord` | "Defines the objects and their relationships." |
| **3 — Workflows + Sequence UML** | Booking, cancellation, limits, conflicts | "Validates and processes reservations." |
| **4 — Patterns + Admin/Security** | Closures, check-in/out, no-show, virtual deposit handling | "Handles operational control and keeps states consistent." |

## Three design patterns to recognize

- **Repository:** One component stores and retrieves reservations; services do not manage raw arrays themselves.
- **State:** A reservation behaves differently when `Reserved`, `Checked In`, `Cancelled`, `Completed`, or `No Show`.
- **Strategy (team integration):** Separates interchangeable deposit/booking policies if Person 4 has added it; check final source before claiming it is integrated.

## Live 2-minute demonstration

1. Run `npm start` and open `http://localhost:3000`.
2. Log in as `S1001` with `DemoPass123!`; show that students can create reservations.
3. Log out. Log in as `SEC1001`; show security sees bookings and can confirm arrivals, but cannot add users.
4. Log out. Log in as `ADM1001`; show administrator user management.
5. Run `npm test` and point to the authentication and role tests.

**Honest limitation:** The current checkout is a prototype; the physical space list and administrator parking-hour rules must be integrated by your teammates. Don't describe them as complete until the final merged version passes tests.
