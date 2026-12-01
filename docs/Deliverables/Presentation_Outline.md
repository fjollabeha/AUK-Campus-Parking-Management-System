# AUK Campus Parking Management System
## Complete Project Presentation - Part 1 and Part 2

**Course:** SWEN 383 - Software Design Principles and Patterns  
**Institution:** RIT Kosovo  
**Instructor:** Valon Raca  
**Team:** Enisi me Bijat  
**Members:** Marigona, Enis, Anese, Fjolla  
**Presentation:** Project Part 1 - Design and Part 2 - Implementation  
**Recommended Duration:** 8-10 minutes

---

# 1. Introduction and Project Overview

**Duration: 50 seconds**

- Introduce the AUK Campus Parking Management System.
- Explain the problem: finding available parking spaces, avoiding booking conflicts, and managing parking efficiently.
- Introduce the four main user roles:
  - Students
  - Staff members
  - Security personnel
  - Administrators
- Explain the project's main objective: developing an organized parking management solution that allows users to reserve spaces while giving administrators and security personnel the necessary management tools.

# 2. Project Scope and Business Rules - Part 1

**Duration: 1 minute**

### In Scope

- User authentication and role-based permissions.
- Viewing parking availability and status.
- Creating, viewing, and cancelling eligible reservations.
- Booking validation and double-booking prevention.
- Security check-in and check-out.
- Simulated €1 deposits, refunds, and deposit retention.
- Administrative management of users, parking spaces, reservations, and operating hours.

### Out of Scope

- Real payment processing.
- Physical parking sensors and automated parking gates.
- Camera-based license plate recognition.
- GPS navigation and AI-based predictions.
- Integration with existing university systems.
- Separate native Android and iOS applications.

### Key Business Rules

- A reservation cannot exceed six hours.
- Bookings can be made up to 24 hours in advance.
- Each user can have only one open reservation at a time.
- The same parking space cannot have overlapping reservations.
- Reservations must fall within configured operating hours.
- The virtual €1 deposit is refunded or retained according to cancellation and attendance rules.

# 3. System Design - UML Class Diagram

**Duration: 1 minute**

The class diagram represents the system's structure, including its classes, attributes, methods, and relationships.

### Main Classes

- **User:** Stores common user information.
- **Student:** Represents a student using the system.
- **StaffMember:** Represents a staff member.
- **SecurityPersonnel:** Confirms vehicle arrivals and departures.
- **Administrator:** Manages users, parking spaces, reservations, and operating hours.
- **Vehicle:** Stores registered vehicle information.
- **ParkingSpace:** Represents a parking space and manages its availability.
- **Reservation:** Stores reservation details, times, statuses, and operations.
- **DepositRecord:** Tracks simulated deposits and their statuses.
- **OperatingHours:** Defines permitted parking hours.

### Important Design Decisions

- Inheritance allows specialized user classes to share common information and behavior.
- Associations connect users, vehicles, reservations, parking spaces, and deposits.
- Multiplicity defines how many objects can participate in a relationship.
- Separate classes help organize responsibilities and improve maintainability.

**Show:** Class diagram PNG.

# 4. System Interactions - Sequence Diagrams

**Duration: 1 minute 30 seconds**

The sequence diagrams explain how different components interact when users perform important operations.

### A. Reserve a Parking Space

1. The student requests available parking spaces for a selected time interval.
2. The system checks booking rules and parking-space availability.
3. The reservation is validated.
4. If valid, the system creates the reservation and records the simulated €1 deposit.
5. The student receives confirmation.
6. If the space is unavailable or the rules are violated, the system displays an appropriate message.

### B. Cancel a Reservation

1. The student requests cancellation.
2. The system finds the reservation and checks cancellation eligibility.
3. If cancellation is allowed, the reservation is cancelled.
4. The deposit is refunded or retained according to the cancellation rules.
5. The system confirms the outcome.

### C. Administrator Manages Parking Availability

1. The administrator requests a parking-availability update.
2. The system verifies administrator permissions.
3. The system checks whether the parking space exists.
4. The proposed status is validated.
5. The system checks for affected reservations.
6. If the update is valid and there are no unresolved conflicts, the parking status is updated.

### D. Check-In, Check-Out, and No-Show

1. Security personnel locate a reservation.
2. The system verifies the security role and vehicle information.
3. When the vehicle arrives, the reservation is checked in.
4. When the vehicle leaves, the reservation is completed and the held deposit is refunded.
5. If the user does not arrive within the permitted grace period, the reservation can become a No-Show and the deposit is retained.

**Show:** The relevant sequence diagrams as you explain each workflow.

# 5. Design Risks and Proposed Patterns - Part 1

**Duration: 50 seconds**

### Risk 1: Double Booking of Parking Spaces

**Proposed Pattern: Repository Pattern**

- Separates reservation data operations from booking business logic.
- Supports Low Coupling and the Single Responsibility Principle.
- Database transactions and conflict checks are also needed to prevent simultaneous overlapping bookings.

### Risk 2: Incorrect Reservation and Deposit Statuses

**Proposed Pattern: State Pattern**

- Organizes behavior according to the current reservation state.
- Helps ensure that only permitted actions and status transitions occur.
- Connects to the Single Responsibility Principle and GRASP Polymorphism.

These patterns were proposed as design solutions for the identified risks.

# 6. Implementation and Application Architecture - Part 2

**Duration: 1 minute**

After completing the design phase, we moved to implementation.

### Technologies Used

- **Node.js:** Backend runtime.
- **HTML:** Application structure.
- **CSS:** User interface styling.
- **JavaScript:** Frontend and backend functionality.
- **Node.js Test Runner:** Automated testing.
- **Git and GitHub:** Version control and team collaboration.
- **PlantUML:** UML diagram creation.

The application uses Node.js built-in modules and does not require external npm packages.

### Application Architecture

The project was organized into separate folders based on responsibility:

- **application:** Application entry points and server setup.
- **authentication:** Authentication and role permissions.
- **domain:** Core domain models.
- **repositories:** Data access and storage.
- **reservation-states:** Reservation state management.
- **services:** Application business logic.
- **strategies:** Deposit policy implementations.
- **public:** Frontend files.
- **tests:** Automated test suites.

This structure separates responsibilities and makes the application easier to maintain, test, and extend.

# 7. Implemented Functionality - Part 2

**Duration: 1 minute**

The implementation brings the system design into a working application.

### Authentication and Access Control

- Users can log in using their credentials.
- The system supports four roles: Student, Staff, Security, and Administrator.
- Role-based permissions restrict access to authorized operations.
- Users cannot access other users' private reservations or perform unauthorized administrative actions.

### Reservation Management

- Users can create reservations.
- The system validates reservation durations and booking rules.
- Overlapping reservations are rejected.
- Users can cancel eligible reservations.
- Reservation states manage the booking lifecycle.

### Security and Administration

- Security personnel can check vehicles in and out.
- The system supports No-Show processing after the grace period.
- Administrators can manage parking-space availability and user accounts.
- Deposit policies handle simulated refunds and retention.

### Application Demonstration

For the live demonstration, show:

1. The login screen.
2. A student logging in.
3. Reservation functionality.
4. Security check-in/check-out functionality.
5. Administrative functionality.

# 8. Testing and Verification - Part 2

**Duration: 45 seconds**

We created automated tests to verify that the main system operations behave as expected.

### Test Categories

- **Authentication:** Login validation, passwords, and session handling.
- **Application Access:** Role permissions and unauthorized access prevention.
- **Reservations:** Booking validation, cancellations, and reservation states.
- **Administration:** Parking-space management, deposits, check-in/check-out, and No-Show behavior.

### Testing Results

**30 automated tests passed, with zero failures.**

The tests verify important business rules, role permissions, reservation transitions, and administrative operations.

# 9. Limitations and Future Improvements

**Duration: 40 seconds**

Although the application demonstrates the main system workflows, some improvements would be necessary before real-world deployment.

### Current Limitations

- Data is stored in memory and resets when the application restarts.
- Deposits are simulated rather than processed through a real payment provider.
- The application is a local course prototype.
- Production-level deployment security and infrastructure are not yet implemented.

### Future Improvements

- Integrate a persistent database.
- Introduce real payment processing.
- Add physical parking sensors and automated gates.
- Implement license plate recognition.
- Develop mobile applications.
- Improve reporting and parking analytics.

# 10. Conclusion

**Duration: 30 seconds**

- Part 1 established the system requirements, scope, business rules, UML diagrams, and proposed design patterns.
- Part 2 transformed the design into a working Node.js application.
- The implementation demonstrates authentication, role-based permissions, reservation management, security operations, administration, and automated testing.
- The project helped us apply software design principles and patterns to a practical system.

**Thank you for listening. We are happy to answer your questions.**

---

# Presentation Timing

| Section | Duration |
|---|---:|
| 1. Introduction and overview | 50 sec |
| 2. Scope and business rules | 1 min |
| 3. UML class diagram | 1 min |
| 4. Sequence diagrams | 1 min 30 sec |
| 5. Design risks and patterns | 50 sec |
| 6. Implementation and architecture | 1 min |
| 7. Implemented functionality | 1 min |
| 8. Testing results | 45 sec |
| 9. Limitations and improvements | 40 sec |
| 10. Conclusion | 30 sec |
| **Total** | **9 minutes 5 seconds** |

---

# Repository

[AUK Campus Parking Management System - GitHub](https://github.com/fjollabeha/AUK-Campus-Parking-Management-System)