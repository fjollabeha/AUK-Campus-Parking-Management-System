Part 2 — Member 4: Design Patterns, Administration and Testing
Contribution: Marigona — implementation and tests under `src/services/AdminParkingService.js`, `SecurityService.js`, `DepositService.js`, `src/policies/DepositPolicy.js`, `src/repositories/ParkingSpaceRepository.js`, and `tests/Member4Services.test.js`.
Working features
Administrators can mark a space `Available` or `Unavailable`. Non-administrators are denied. Disabling a space with an active reservation is rejected, protecting existing bookings.
Security personnel verify the vehicle ID before check-in and checkout. The existing reservation State implementation validates transitions. Checkout completes the reservation and refunds a held virtual deposit.
Security can mark a no-show only after the existing ten-minute grace-period check. Its deposit is retained. Attempts to settle the same held deposit twice are rejected.
Role checks use the supplied actor's `role` field. These are service-level checks, not a complete login/authentication implementation; Person 1 must supply trusted authenticated actors.
Three applied patterns and their purpose
Repository — `ReservationRepository` and `ParkingSpaceRepository` isolate storage operations from business rules. `ReservationService` queries the reservation repository to reject overlapping bookings. This addresses Part 1's double-booking risk at the application level. Limitation: in-memory conflict checks are not atomic; persistent deployment would need a transaction/locking or equivalent concurrency guarantee. SRP; GRASP Low Coupling and Information Expert.
State — `Reservation` delegates actions to `ReservedState` and `CheckedInState`, among others. A cancelled booking cannot be checked in and a completed one cannot be checked out again. This addresses invalid lifecycle transitions in Part 1. SRP; GRASP Polymorphism.
Strategy — `DepositService` accepts `RefundDepositPolicy` or `RetainDepositPolicy` when settling a held deposit, making the refund/retention decision interchangeable. This extends Part 1's concern about incorrect deposit handling and prevents repeated settlement. Open/Closed Principle (new strategies can be supplied without editing the settlement method), Dependency Inversion at the policy interface, GRASP Protected Variations.
Integration responsibilities
Member 1: connect trusted authenticated user roles to administration/security services.
Member 2: include parking-space repository/service and deposit strategies in the final UML; align any domain `ParkingSpace` model with the repository's `{id, status}` interface.
Member 3: check `ParkingSpaceRepository.findById(id).status === "Available"` during booking once a repository is wired in. The standalone reservation workflow currently does not consult administered availability. Coordinate before modifying that teammate-owned service.
For a full deployment, store reservations and deposit changes transactionally; current repositories are in memory and deposits are simulated.
Testing evidence
Run `node --test tests/*.test.js` from the repository root. The Member 4 tests cover unauthorized administration, availability changes, active-booking protection, role/vehicle verification, successful check-in/out, double checkout, Strategy settlement, double settlement and the no-show grace period. The rest of the tests are owned by Member 3.
Defense talking points
Why not Singleton? A global repository instance would obscure dependencies and make independent tests more difficult; explicit constructor injection is clearer.
Why not Factory Method? Model creation is simple today. A factory would be useful if constructing different parking-space or user variants became complicated, but adds little value now.
Why not Observer? Event-driven alerts could notify admins when availability changes, but the current implementation has no subscriber requirement. We should not claim it is implemented.
What is unfinished? This is a service-layer implementation, not a complete UI or persistent application. Person 1's authorization layer and Member 3's availability validation still need integration.
