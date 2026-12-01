# UML Class Diagram Explanation

## AUK Campus Parking Management System

The UML Class Diagram illustrates the structure of the AUK Campus Parking Management System. It presents the main domain classes, their attributes and methods, the relationships between classes, and the services responsible for managing the system's operations.

### 1. Main Domain Classes

- **User:** Represents a system user and stores common information such as ID, name, and role.
- **Vehicle:** Represents a user's registered vehicle and stores its license plate, make, model, color, and approval status.
- **ParkingSpace:** Represents a parking space and manages its availability status.
- **Reservation:** Stores reservation information, including the user, vehicle, parking space, start time, end time, reservation status, and deposit information.
- **DepositRecord:** Tracks the virtual deposit associated with a reservation, including its amount, status, and last update time.
- **OperatingHours:** Defines the campus parking operating hours and checks whether reservations fall within the permitted hours.

### 2. Services and Repositories

The system uses service classes to coordinate application operations and repository classes to manage stored data.

- **AuthService:** Handles user registration, authentication, sessions, and user management.
- **ReservationService:** Validates reservation requests and manages reservation creation, cancellation, check-in, check-out, and no-show operations.
- **SecurityService:** Supports security personnel with vehicle verification, check-in, check-out, and no-show management.
- **AdminParkingService:** Allows administrators to manage parking space availability.
- **DepositService:** Handles deposit settlement using the appropriate deposit policy.
- **ReservationRepository:** Stores and retrieves reservation records.
- **ParkingSpaceRepository:** Stores and manages parking space information.

### 3. Class Relationships

The diagram illustrates several relationships:

- **Role representation:** User roles are represented through the role attribute in the User class and the role definitions in the authentication module.
- **Association:** Users are associated with their vehicles and reservations. Reservations are also associated with vehicles and parking spaces.
- **Composition:** A Reservation owns its DepositRecord, representing the deposit associated with that reservation.
- **Dependency:** Services depend on repositories, domain classes, and supporting components to perform their operations.

### 4. Design Patterns

The implementation uses several object-oriented design patterns:

**State Pattern**

The Reservation class uses different state classes to represent reservation lifecycle stages, including Reserved, Checked In, Completed, Cancelled, and No Show. The reservation delegates state-specific operations to the appropriate state object.

**Strategy Pattern**

The DepositService uses deposit policies to determine how deposits are settled. RefundDepositPolicy handles refunds, while RetainDepositPolicy handles deposit retention. This separates deposit settlement rules from the service itself.

**Repository Pattern**

ReservationRepository and ParkingSpaceRepository separate data storage and retrieval operations from the business logic in the service classes.

### 5. Reservation and Deposit Lifecycle

When a reservation is created, the system creates an associated DepositRecord with an initial status of Held.

The deposit status is updated according to the reservation outcome:

- Early cancellation: the deposit is refunded.
- Late cancellation: the deposit is retained.
- No-show: the deposit is retained.
- Successful check-out: the deposit is refunded.

This keeps the reservation's deposit status synchronized with its associated deposit record.

### 6. Purpose of the Diagram

The UML Class Diagram provides an overview of the system's architecture and demonstrates how the domain classes, services, and repositories work together. It also illustrates the use of object-oriented principles and design patterns to support reservation management, parking availability, security operations, and virtual deposit handling.