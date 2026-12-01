# AUK Campus Parking Management System

A campus parking management system designed for the American University in Kosovo (AUK), developed for **SWEN 383 - Software Design Principles and Patterns**.

## Project Information

| Detail | Information |
|---|---|
| Course | SWEN 383 - Software Design Principles and Patterns |
| Institution | RIT Kosovo |
| Instructor | Valon Raca |
| Team | Enisi me Bijat |
| Team Members | Marigona, Enis, Anese, and Fjolla |
| Project Parts | Part 1 - Design; Part 2 - Implementation |
| Presentation Date | December 2, 2026 |

## Project Overview

The AUK Campus Parking Management System is designed to help students and staff reserve parking spaces on campus. It also supports administrators in managing parking availability and security personnel in confirming vehicle arrivals and departures.

The project applies software design principles and patterns through requirements analysis, UML modeling, architectural design, and implementation.

## Main Features

- Reserve a parking space.
- Cancel an existing parking reservation.
- Manage parking space availability.
- Track reservation and deposit statuses.
- Confirm vehicle arrivals and departures.
- Apply reservation time limits, operating hours, and cancellation rules.
- Support role-based access for students, staff, security personnel, and administrators.

## Technologies

- **Runtime:** Node.js (version 18 or newer)
- **Backend:** Node.js built-in modules
- **Frontend:** HTML, CSS, and JavaScript
- **Testing:** Node.js built-in test runner
- **Modeling:** UML and PlantUML
- **Version Control:** Git and GitHub

No external npm packages are required.

## Running the Application

### Requirements

- Node.js 18 or newer
- A web browser

### Start the Application

1. Clone or download the repository.
2. Open the project folder in VS Code.
3. Open a terminal in the repository's root directory.
4. Start the application:

   ```bash
   npm start
   ```

5. Open the application in your browser:

   `http://localhost:3000`

### Run Automated Tests

To run the automated test suite:

```bash
npm test
```

The tests cover authentication, application access, reservation functionality, and administration services.

### Demo Accounts

For the classroom demonstration, use the following accounts with the password `DemoPass123!`.

| Login ID | Role | Access |
|---|---|---|
| `S1001` | Student | Reserve and cancel personal bookings |
| `STAFF1001` | Staff | Reservation functionality |
| `SEC1001` | Security | View reservations and confirm arrival/departure |
| `ADM1001` | Administrator | Administrative functionality |

**Note:** This is a local course prototype. Accounts and reservations are held in memory and reset when the application restarts. Demo credentials must not be used in a public deployment. Production deployment requires additional persistence and security work.

## Project Structure

The repository is organized into application code, automated tests, documentation, and UML diagrams.

```text
AUK-Campus-Parking-Management-System/
│
├── public/                     # Frontend files
│   ├── index.html
│   ├── styles.css
│   └── app.js
│
├── src/
│   ├── application/            # Application entry points
│   ├── authentication/         # Authentication and access control
│   ├── domain/                 # Core domain models
│   ├── repositories/           # Data access and storage
│   ├── reservation-states/     # Reservation state management
│   ├── services/               # Application services
│   └── strategies/             # Strategy implementations
│
├── tests/
│   ├── authentication/         # Authentication and access tests
│   ├── reservations/           # Reservation tests
│   └── administration/         # Administration tests
│
├── docs/
│   ├── Deliverables/           # Final project deliverables
│   ├── Defense_Materials/      # Presentation and defense preparation
│   ├── Project_Documentation/  # Requirements and project documentation
│   └── UML/
│       ├── Class_Diagram/
│       └── Sequence_Diagrams/
│
├── package.json
└── README.md
```

## Project Documentation

### Main Deliverables

- [Project Part 1 Report (PDF)](docs/Deliverables/SWEN383_P1_EnisiMeBijat.pdf)
- [Five-Minute Presentation Outline](docs/Deliverables/Presentation_Outline.md)

### Project Documentation

- [Project Description and Scope](docs/Project_Documentation/PROJECT_DESCRIPTION_AND_SCOPE.md)
- [Design Risks and Patterns](docs/Project_Documentation/Design_Risks_and_Patterns.md)
- [Updated Requirements and Scope - Person 1](docs/Project_Documentation/PART2_REQUIREMENTS_AND_SCOPE.md)
- [Marigona - Part 2 Design and Testing](docs/Project_Documentation/Marigona_Part2_Design_and_Testing.md)

### Defense Materials

- [Person 1 Report Section](docs/Defense_Materials/PART2_MEMBER1_REPORT_SECTION.md)
- [Person 1 Defense Cheat Sheet](docs/Defense_Materials/MEMBER1_DEFENSE_CHEATSHEET.md)

## UML Diagrams

### Class Diagram

The class diagram represents the main system classes, their attributes, methods, and relationships.

- [View Class Diagram (PNG)](docs/UML/Class_Diagram/AUK_Parking_Class_Diagram.png)
- [View PlantUML Source](docs/UML/Class_Diagram/AUK_Parking_Class_Diagram.puml)
- [Read Class Diagram Explanation](docs/UML/Class_Diagram/UML_Class_Diagram_Explanation.md)

### Sequence Diagrams

The sequence diagrams illustrate the interactions between system components during important operations.

**1. Reserve a Parking Space**

- [View Diagram (PNG)](docs/UML/Sequence_Diagrams/Sequence_Reserve_Parking.png)
- [View PlantUML Source](docs/UML/Sequence_Diagrams/Sequence_Reserve_Parking.puml)

**2. Cancel a Reservation**

- [View Diagram (PNG)](docs/UML/Sequence_Diagrams/Sequence_Cancel_Reservation.png)
- [View PlantUML Source](docs/UML/Sequence_Diagrams/Sequence_Cancel_Reservation.puml)

**3. Administrator Manages Parking Availability**

- [View Diagram (PNG)](docs/UML/Sequence_Diagrams/Sequence_Admin_Manage_Availability.png)
- [View PlantUML Source](docs/UML/Sequence_Diagrams/Sequence_Admin_Manage_Availability.puml)

**4. Check-In, Check-Out, and No-Show**

- [View Diagram (PNG)](docs/UML/Sequence_Diagrams/Sequence_CheckIn_CheckOut_NoShow.png)
- [View PlantUML Source](docs/UML/Sequence_Diagrams/Sequence_CheckIn_CheckOut_NoShow.puml)

## Design Risks and Patterns

| Design Risk | Proposed Pattern or Solution |
|---|---|
| Double booking | Repository Pattern to centralize reservation data access, supported by conflict checks and database transactions |
| Incorrect reservation or deposit statuses | State Pattern to organize status-dependent behavior and valid state transitions |

These patterns represent proposed design approaches for addressing the identified risks.

## Team

**Enisi me Bijat**

- Marigona
- Enis
- Anese
- Fjolla

## Repository

[**AUK Campus Parking Management System - GitHub**](https://github.com/fjollabeha/AUK-Campus-Parking-Management-System)