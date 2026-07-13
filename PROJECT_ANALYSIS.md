# PROJECT_ANALYSIS: Smart Task Manager with Rule-Based Prioritization

---

## 1. Project Overview

### Project Name
**Smart Task Manager with Rule-Based Prioritization**

### Project Narrative
The Smart Task Manager with Rule-Based Prioritization is a full-stack web application designed to optimize personal productivity by helping users organize, rank, and track their tasks and recurring daily habits. The system integrates two core functional modules:
1. **Priority Task Manager**: A deadline-driven task manager that dynamically ranks tasks using a multi-factor weighted prioritization formula based on urgency, importance, and day-congested workload.
2. **Daily Routine Tracker**: A time-budget tracker for daily recurring routines (such as exercise, deep work sessions, meals, and reading) that monitors progress in hours utilized out of a 16-hour productive day (excluding 8 hours of sleep). It resets task states at midnight and carries forward incomplete tasks.

```mermaid
graph TD
    App[App.jsx Shell] -->|Tab: Priority Tasks| PM[Priority Task Manager]
    App -->|Tab: Daily Routine| RT[Daily Routine Tracker]
    
    PM -->|Fetch API| TC[TaskController]
    RT -->|Fetch API| RC[RoutineController]
    
    TC -->|Calculate Score| PS[PriorityService]
    TC -->|CRUD| TS[TaskService]
    RC -->|Habit Logs & Stats| RTS[RoutineTaskService]
    
    RTS -->|Midnight Reset| DRS[DailyResetService]
    
    TS -->|JPA| DB[(MySQL Database)]
    RTS -->|JPA| DB
    DRS -->|JPA| DB
```

### Target Users
* Software engineers, students, and professionals managing multiple projects with conflicting deadlines.
* Individuals attempting to build structured, daily recurring habits while tracking time-utilization statistics.

### Real-World Use Case
Consider an ISE engineering student at Dayananda Sagar College of Engineering preparing for semester exams while managing backend project deadlines, preparing presentations, and trying to maintain a daily morning workout and reading routine. Under standard task lists, the student faces decision fatigue sorting through 15 tasks. This system ranks their one-off tasks dynamically, showing a red "High Priority" badge for the slide deck due tomorrow, while automatically maintaining their daily workout and reading routine checklist, resetting progress each day without manual re-entry.

### Importance of the Project
This project acts as a bridge between simple static list tracking and automated decision support systems. It demonstrates clean coding principles, separation of concerns in a Spring Boot environment, transactional data integrity, and a custom data visualization engine built on React without relying on heavy external libraries.

---

## 2. Problem Statement

### The Real-World Productivity Gap
In the modern workplace, users face information overload. Passive task lists (such as paper checklists or basic to-do apps) store tasks but fail to assist in the cognitive process of selecting what to do next. When a user has many active tasks, they waste valuable time and energy sorting through deadlines, estimating importance, and resolving priority conflicts. This mental overload frequently results in decision paralysis, stress, and missed deadlines.

Furthermore, habit tracking tools and task planners are historically disconnected. Users who repeat routines (e.g., workouts, deep work blocks) must manually check off and uncheck tasks at the end of every day, leading to tracking fatigue. Additionally, these tools do not provide a clear picture of time utilization. Measuring productivity in terms of task counts (e.g., "5/10 tasks completed") is misleading; completing a 2-hour study session is significantly more productive than completing three 5-minute tasks, yet basic systems count the latter as three times more productive.

### pre-existing Limitations
* **Drag-and-Drop / Manual Re-ranking**: Tools require manual dragging of cards, which is subjective and does not scale as tasks grow.
* **Cron-Job Limitations**: Habit tools either do not reset automatically or delete past performance history when they do reset.
* **Lack of Workload Context**: Passive tools evaluate tasks in isolation, failing to notice when several deadlines fall on the same day.

### Beneficiaries
Software developers, researchers, students, and managers benefit by reclaiming cognitive space, reducing decision fatigue, and receiving clear, hours-based progress visualizations of their daily efforts.

---

## 3. Motivation Behind Choosing This Project

As a software engineer, building a CRUD application is a solved problem. I wanted to build a project that challenged me to solve complex, real-world problems in system design and data modeling:
* **The Prioritization Problem**: Ranks tasks dynamically by evaluating deadline proximity, user-assigned importance, and same-day workload congestion.
* **Explainable Logic vs. Machine Learning**: Opting for a deterministic, rule-based approach over ML models ensures that the code remains fully explainable, transparent, and debuggable. The system is architected so that the rule engine can later be swapped for a machine-learning model without changing the database or client endpoints.
* **Advanced Data Modeling**: Modeling a recurring daily routine while preserving historical logs requires a normalized database schema. Designing the relationship between routine definitions (`RoutineTask`) and their daily state (`DailyLog`) with unique constraints and soft deletes was a valuable exercise in relational database design.
* **Performance Optimization**: Dynamic priority scores depend on transient data (workload density changes as other tasks are added or completed). Calculating these scores on every read request in-memory rather than relying on stale cached rows required optimizing the data flow.

---

## 4. Functional Requirements

### Priority Task Manager Module
* **Create Task**: Users add tasks with a Title, Description, Deadline (LocalDate), and Importance level (HIGH, MEDIUM, LOW).
* **Dynamic Prioritization**: The system calculates a priority score (0.0 to 100.0) based on urgency, importance, and workload.
* **Prioritized List View**: Displays tasks sorted by priority score in descending order, with color-coded badges based on the score:
  * **Red Badge (High Priority)**: Score > 60
  * **Yellow Badge (Medium Priority)**: Score 30–60
  * **Green Badge (Low Priority)**: Score < 30
* **"Up Next" Featured Card**: Highlights the highest-priority task in a featured layout at the top of the dashboard.
* **Workload-Aware Alerts**: Sends browser desktop notifications when tasks are overdue or due today.
* **Complete & Update**: Users can update task details, mark tasks as complete (filtering them out of the active list), or delete them.

### Daily Routine Tracker Module
* **Routines Definition**: Users enter recurring daily tasks with a Title, Start Time, and Duration (hours and minutes).
* **Automated Midnight Reset**: A scheduled background job resets the status of active routines at midnight, generating a fresh checklist for the next day.
* **SVG Donut Graph**: A custom SVG donut chart visualizes the 24-hour day in four categories:
  * **Completed (Green)**: Real-time duration of completed routines.
  * **Remaining (Amber)**: Real-time duration of incomplete planned routines.
  * **Free Time (Grey)**: Available hours remaining (16 hours minus planned hours).
  * **Sleep (Dark Blue)**: A locked segment representing a standard 8-hour sleep block.
* **Carry Over**: Yesterday's incomplete tasks are displayed in a collapsible banner, allowing users to carry them over individually or all at once.
* **Overplanning Warning**: Displays an warning if planned routines exceed 16 available hours.
* **Soft Delete**: Soft-deletes routines (`isDeleted = true`) to remove them from future checklists while preserving historical log data.

---

## 5. Non-Functional Requirements

### Performance
* Recalculates priority scores in-memory during fetch operations.
* Minimizes database calls by joining `daily_logs` and `routine_tasks` in a single query.
* Uses indexed lookups for daily log queries.

### Security & Data Validation
* Implements input validation on both the client and server (using Hibernate Validator annotations).
* Implements database constraints (foreign keys, unique indexes) to prevent duplicate log entries.
* Configures CORS rules centrally to allow secure cross-origin communication between ports 3000/5173 and 8080.

### Scalability & Maintainability
* Separates logic cleanly into Controller, DTO, Service, Entity, and Repository layers.
* Uses soft deletes on routines to maintain clean data relationships and preserve historical logs.
* Keeps components modular, separation between the Priority Task and Daily Routine modules.

### Reliability & Availability
* Employs transactional boundaries (`@Transactional`) to ensure database writes are atomic.
* Runs scheduled daily resets in the background, logging completions and errors using SLF4J.

---

## 6. Complete Project Architecture

This application is built on a clean 3-tier architecture, maintaining separation between presentation, business logic, and persistence.

```
[Client Browser]
       │ (HTTP Requests / JSON)
       ▼
┌────────────────────────────────────────────────────────┐
│             Tier 1: Presentation Layer                 │
│              ReactJS + Vite (Web UI)                   │
└───────────────────────────┬────────────────────────────┘
                            │ Axios API Calls
┌───────────────────────────▼────────────────────────────┐
│              Tier 2: Application Layer                 │
│            Spring Boot 3.x (Web Services)              │
│  ┌──────────────────────────────────────────────────┐  │
│  │ controllers: Route validation & response mapping │  │
│  ├──────────────────────────────────────────────────┤  │
│  │ services: Business logic & calculations          │  │
│  └──────────────────────────────────────────────────┘  │
└───────────────────────────┬────────────────────────────┘
                            │ Spring Data JPA
┌───────────────────────────▼────────────────────────────┐
│                 Tier 3: Data Layer                     │
│                MySQL Relational DB                     │
└────────────────────────────────────────────────────────┘
```

### Folder Structure & Component Map

#### Backend Structure:
* `com.taskmanager.entity`: Contains JPA classes (`Task.java`, `RoutineTask.java`, `DailyLog.java`) and enums (`Importance.java`, `TaskStatus.java`).
* `com.taskmanager.repository`: Holds repositories (`TaskRepository.java`, `RoutineTaskRepository.java`, `DailyLogRepository.java`) that abstract database queries.
* `com.taskmanager.service`: Houses business logic:
  * `TaskService.java`: CRUD operations for prioritized tasks.
  * `PriorityService.java`: Urgency, importance, and workload algorithms.
  * `RoutineTaskService.java`: Stats, completions, and carryovers.
  * `DailyResetService.java`: Background scheduler for daily resets.
* `com.taskmanager.controller`: Exposes REST endpoints (`TaskController.java`, `RoutineController.java`).
* `com.taskmanager.dto`: Decouples persistence models from external API contracts.
* `com.taskmanager.exception`: Contains custom exceptions and the `GlobalExceptionHandler.java`.
* `com.taskmanager.config`: Holds configurations like `CorsConfig.java` and `DataSeeder.java`.

#### Frontend Structure:
* `src/components`: priority task UI cards, lists, and forms.
* `src/routine`: routine tracker components (Banner, Progress Donut, RoutineCard, Form, View).
* `src/services`: central Axios client instance.

---

## 7. Tech Stack Analysis

* **Java 17**: Selected for its long-term support (LTS) status, improved compiler performance, pattern matching, and record types. It serves as the core language for the backend.
* **Spring Boot 3.x**: Simplifies configuration and deployment. It provides dependency injection, integrated MVC REST capabilities, validation support, and task scheduling out of the box.
* **ReactJS**: A component-based frontend library that manages state updates efficiently. It allows the UI to render updates in real time without full page reloads.
* **MySQL**: A relational database chosen for its structured schema, ACID compliance, and support for foreign keys, unique constraints, and indexes.
* **Spring Data JPA & Hibernate**: Replaces raw JDBC queries, reducing boilerplate code and providing object-relational mapping.
* **REST APIs**: Provides stateless communication between the React frontend and Spring Boot backend.
* **Maven**: Manages dependency resolution and builds reproducible JAR archives.

---

## 8. Dependency Analysis

### Backend (`pom.xml`)
* **spring-boot-starter-web**: Enables Tomcat, REST endpoints, and MVC mapping. If removed, the application cannot serve HTTP requests.
* **spring-boot-starter-data-jpa**: Integrates Hibernate and Spring JPA repositories. If removed, we would have to write manual JDBC queries.
* **spring-boot-starter-validation**: Provides JSR-380 Bean Validation annotations. If removed, invalid data would reach the service layer and database, causing data integrity issues.
* **mysql-connector-j**: MySQL driver for JDBC connection. If removed, Spring Boot cannot connect to the database.
* **lombok**: Dynamically generates boilerplate code (getters, setters, constructors). If removed, compilation fails unless getters and setters are manually written.

### Frontend (`package.json`)
* **react & react-dom**: Core React libraries.
* **axios**: Promise-based HTTP client for API requests. If removed, we would need to write verbose `fetch()` requests.
* **lucide-react**: Provides clean, modern icons. If removed, UI icons would fail to render.
* **vite**: A build tool that enables fast hot-module replacement (HMR) during development.

---

## 9. Database Design

The relational database design ensures data normalization and integrity across three tables:

```
                  [tasks]
                  ├── id (PK, BIGINT, AUTO_INCREMENT)
                  ├── title (VARCHAR, NOT NULL)
                  ├── description (TEXT)
                  ├── deadline (DATE, NOT NULL)
                  ├── importance (VARCHAR, NOT NULL)
                  ├── status (VARCHAR, NOT NULL)
                  ├── priority_score (DOUBLE)
                  └── created_at (TIMESTAMP)

                  [routine_tasks]
                  ├── id (PK, BIGINT, AUTO_INCREMENT)
                  ├── title (VARCHAR, NOT NULL)
                  ├── start_time (TIME, NOT NULL)
                  ├── expected_duration (INT, NOT NULL)
                  ├── created_at (TIMESTAMP)
                  └── is_deleted (BOOLEAN, NOT NULL)
                         │
                         │ 1 (Routine Definition)
                         │
                         │ 1..* (Daily Status Logs)
                         ▼
                  [daily_logs]
                  ├── id (PK, BIGINT, AUTO_INCREMENT)
                  ├── routine_task_id (FK, BIGINT, NOT NULL)
                  ├── log_date (DATE, NOT NULL)
                  ├── completed (BOOLEAN, NOT NULL)
                  ├── carried_over (BOOLEAN, NOT NULL)
                  └── completed_at (TIMESTAMP)
```

### Table Structure & Schema Specifications

#### 1. `tasks` (Priority Task Manager Data)
* Stores tasks with urgency, importance, status, and calculated priority score.

#### 2. `routine_tasks` (Daily Routine Definitions)
* Stores recurring daily routine definitions.
* Contains `is_deleted` for soft deletion, preserving historical logs.

#### 3. `daily_logs` (Daily Execution States)
* Tracks daily status logs for routine tasks.
* Enforces a unique constraint on `(routine_task_id, log_date)` to prevent duplicate logs.
* Employs an index on `(routine_task_id, log_date)` for fast query performance.

---

## 10. API Analysis

### prioritized Task Endpoints (`/api/tasks`)

| Method | Endpoint | Purpose | Request Body | Response | Auth |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/tasks` | Create priority task | `TaskRequestDTO` | `TaskResponseDTO` | No |
| **GET** | `/api/tasks` | Fetch all tasks | None | `List<TaskResponseDTO>` | No |
| **GET** | `/api/tasks/prioritized` | Fetch tasks sorted by priority | None | `List<TaskResponseDTO>` | No |
| **PUT** | `/api/tasks/{id}` | Update task details | `TaskRequestDTO` | `TaskResponseDTO` | No |
| **DELETE** | `/api/tasks/{id}` | Delete a task | None | HTTP 200 / 204 | No |
| **PATCH** | `/api/tasks/{id}/status` | Update task status | `Map<String, String>` | `TaskResponseDTO` | No |

### Daily Routine Tracker Endpoints (`/api/routine`)

| Method | Endpoint | Purpose | Request Body | Response | Auth |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/routine/tasks` | Add routine definition | `RoutineTaskRequestDTO` | `RoutineTaskResponseDTO` | No |
| **GET** | `/api/routine/today` | Fetch today's routines & stats | None | `Map<String, Object>` | No |
| **PATCH** | `/api/routine/{id}/complete` | Mark routine complete | None | `DailyStatsDTO` | No |
| **DELETE** | `/api/routine/{id}` | Soft delete a routine | None | HTTP 204 | No |
| **GET** | `/api/routine/yesterday/incomplete` | Fetch yesterday's incomplete routines | None | `List<RoutineTaskResponseDTO>` | No |
| **POST** | `/api/routine/carryover/{id}` | Carry over one routine | None | `RoutineTaskResponseDTO` | No |
| **POST** | `/api/routine/carryover/all` | Carry over all incomplete routines | None | `List<RoutineTaskResponseDTO>` | No |

---

## 11. Authentication & Security

### Security & Data Protection Mechanisms
* **central CORS Configuration**: Configured centrally in `CorsConfig.java` to whitelist React development ports (3000/5173), preventing unauthorized origin requests.
* **Server-Side Validation**: Implements JSR-380 validation (`@NotBlank`, `@Min`, `@Max`, `@Future`, `@NotNull`) to validate incoming payloads before processing.
* **SQL Injection Prevention**: Uses Hibernate's parameterized queries to automatically sanitize database inputs.
* **Database Unique Constraints**: Enforces constraints at the database level to maintain data integrity and prevent duplicate log entries.
* **Global Exception Handling**: Employs a global exception handler (`GlobalExceptionHandler.java`) to intercept errors, log details using SLF4J, and return structured JSON responses without exposing internal stack traces.

---

## 12. Why This Tech Stack?

* **Spring Boot vs. Node.js**: Spring Boot provides strong typing, clear compilation checks, dependency injection, and JPA mapping, which is ideal for structured enterprise APIs. While Node.js offers fast setup, Spring Boot is better suited for maintainability and scalability.
* **React vs. Angular**: React is lightweight and uses a virtual DOM, allowing us to build a responsive, state-driven UI with a custom SVG donut chart without the overhead of Angular.
* **MySQL vs. MongoDB**: The routine tracker relies on structured, normalized tables with foreign keys and unique constraints (e.g., mapping `RoutineTask` to `DailyLog`). A relational database like MySQL is a natural fit for this architecture.
* **Hibernate vs. JDBC**: Hibernate maps database rows to Java objects automatically, reducing boilerplate query code and improving development speed.
* **REST vs. SOAP**: REST uses standard HTTP protocols and lightweight JSON payloads, making it faster and easier to integrate with modern web frameworks.

---

## 13. Design Patterns Used

* **MVC Pattern**: Separates routing (Controller), data transfer (DTO), business logic (Service), and data access (Repository).
* **Repository Pattern**: Extends `JpaRepository` to abstract database queries and operations.
* **Builder Pattern**: Enabled via Lombok's `@Builder` annotation to allow clean, readable object instantiations.
* **Dependency Injection (DI)**: Utilizes Spring's constructor injection to decouple classes and simplify unit testing.
* **Strategy Pattern**: The `PriorityService` encapsulates different prioritization logic into separate methods (urgency, importance, workload), acting as a clean prioritization strategy.
* **Template Method Pattern**: Extends `CommandLineRunner` in `DataSeeder.java` to define a standard startup data seeding workflow.

---

## 14. Challenges Faced During Development

### Challenge 1: Lombok Annotation Processor Integration
* **Challenge**: The compiler threw `cannot find symbol` errors for generated getters and setters on entities and DTOs.
* **Solution**: Configured the `maven-compiler-plugin` inside `pom.xml` to explicitly run the Lombok annotation processor during compilation.

### Challenge 2: Stale Priority Scores
* **Challenge**: Priority scores calculated and saved on task creation became stale when other tasks were added or completed.
* **Solution**: Shifted priority calculations in-memory. Scores are now calculated dynamically on every fetch request, using the current state of all active tasks.

### Challenge 3: Duplicate Daily Log Entries
* **Challenge**: A race condition arose when the daily reset job and manual carryover actions occurred simultaneously, causing duplicate daily log entries.
* **Solution**: Added a unique database constraint on `(routine_task_id, log_date)` and refactored the service layer to check for existing logs first, making the carryover process idempotent.

### Challenge 4: Centralized CORS Management
* **Challenge**: Restricting CORS configurations using annotations on individual controllers was error-prone and hard to maintain.
* **Solution**: Implemented a global configuration class implementing `WebMvcConfigurer` to manage CORS rules centrally.

### Challenge 5: Multi-Segment SVG Donut Chart Offset
* **Challenge**: Donut segments overlapped or misaligned because SVG `stroke-dashoffset` behaves as a linear offset rather than a rotation angle.
* **Solution**: Calculated cumulative offsets by summing the lengths of all previous segments and subtracting them from the total circumference, ensuring segments align correctly.

---

## 15. Project Workflow

```
[User Action]
     │
     ▼
[React UI State Update] ──> [Axios Fetch Request]
                                   │ (HTTP / JSON)
                                   ▼
                            [TaskController]
                                   │
                                   ▼
                            [TaskService]
                                   │
                                   ▼
                            [PriorityService]
                                   │ (Recalculate Dynamic Scores)
                                   ▼
                            [TaskRepository]
                                   │
                                   ▼
                            [MySQL Database]
                                   │ (Fetch / Save)
                                   ▼
                            [JSON Response] ──> [React State Refresh] ──> [UI Render]
```

### execution Path Walkthrough

#### prioritized Task Flow:
1. **User Opens Dashboard**: React requests prioritized tasks via `GET /api/tasks/prioritized`.
2. **Prioritization Service**: `TaskService` retrieves uncompleted tasks and recalculates their priority scores in-memory.
3. **Sorting**: Sorts tasks by priority score in descending order.
4. **UI Update**: Maps entities to `TaskResponseDTO` and returns them as a JSON list, rendering color-coded cards and the "Up Next" featured card.

#### Daily Routine Flow:
1. **Toggle Switch**: User navigates to the "Daily Routine" view. React requests today's routines and stats via `GET /api/routine/today`.
2. **Visual Progress**: React renders the SVG donut graph and checkable lists.
3. **Background Scheduler**: At midnight, `DailyResetService` checks active routines and inserts fresh logs for the next day.
4. **Carry Over**: Yesterday's incomplete tasks are displayed in the banner. Carrying them over flags the existing logs as `carriedOver = true` and updates today's checklist.

---

## 16. Error Handling Strategy

* **Validation Handler**: Catches invalid payloads (`MethodArgumentNotValidException`) and returns field-specific error messages.
* **Custom Exceptions**: Exposes custom runtime exceptions like `RoutineTaskNotFoundException`, `DailyLogNotFoundException`, and `DuplicateLogException`.
* **Global Exception Advice**: Annotates `GlobalExceptionHandler` with `@RestControllerAdvice` to intercept exceptions globally and return structured JSON responses containing timestamps and HTTP status codes.
* **Logging**: Uses SLF4J loggers inside service classes to log exceptions, schedulers, and seeders.

---

## 17. Testing Strategy

* **Unit Testing**: Tests core calculations (e.g., `PriorityService.calculatePriorityScore()`) with mocked data.
* **Integration Testing**: Verifies controller endpoints, database mappings, and transactional boundaries.
* **Edge Case Handling**:
  * Calculates priority scores for tasks with distant or missing deadlines.
  * Rejects duplicate logs for the same task and date with a `DuplicateLogException` (409 Conflict).
  * Limits calculated free time in the routine tracker to 0 if planned tasks exceed 16 hours.

---

## 18. Deployment

* **Docker**: Containerize the Spring Boot application and MySQL database to ensure environment consistency.
* **Cloud Deployment (AWS/Azure)**: Host the Spring Boot JAR on AWS Elastic Beanstalk or EC2, and configure a managed database using RDS MySQL.
* **Frontend Hosting (Vercel/Netlify)**: Host the static React assets on Netlify or Vercel, pointing API endpoints to the deployed backend server.
* **CI/CD (GitHub Actions)**: Automate builds, runs, tests, and deployment deployments on every main branch push.

---

## 19. Possible Future Enhancements

* **AI Prioritization**: Replace the rule-based weighted formula with a machine learning classification model trained on user completion histories.
* **Analytics Dashboard**: Introduce a progress page with historical charts showing daily routine completion statistics over weeks and months.
* **Push Notifications**: Integrate native push notifications to alert users when a routine's start time is approaching.
* **Redis Caching**: Cache daily stats queries in Redis to improve performance and reduce database load.

---

## 20. Project Outcome

* **Features Delivered**: Successfully built a prioritized task manager and an automated daily routine tracker with hours-based progress visualizations.
* **Productivity Gains**: Reduces decision fatigue by dynamically pointing out high-priority tasks and automates daily checklists to eliminate re-entry work.
* **Data Logging**: Safely logs daily completion data, allowing users to track progress over time.

---

## 21. Skills Demonstrated

* **System Architecture**: Designing 3-tier RESTful services with clean separation of concerns.
* **Relational Database Design**: Designing normalized schemas, foreign keys, unique constraints, and indexes.
* **Asynchronous Scheduling**: Implementing cron-scheduled background tasks.
* **Dynamic Visualization**: Building custom, animated SVG chart components without external libraries.
* **Error Handling & Validation**: Custom exception handling, centralized validations, and structured API responses.

---

## 22. Technical Interview Questions

### HR & Behavioral Questions (1-10)

#### 1. Why did you choose this project?
I wanted to build a project that solved a real problem I faced: decision fatigue and task tracking friction. Most to-do apps are passive lists. I wanted to design an intelligent scheduler that prioritized tasks dynamically and automated recurring daily routines.

#### 2. What was your contribution to the project?
I built this project end-to-end, designing the database schema, implementing the Spring Boot REST API, developing the React frontend, writing the custom SVG charting component, and configuring the build pipelines.

#### 3. What would you improve in this project?
I would implement Redis caching for daily stats and replace the hardcoded sleep value with a user-configurable sleep profile.

#### 4. How did you handle conflicting requirements?
The midnight reset requirement conflicted with manual carryover actions. I resolved this by enforcing unique database constraints and making the carryover endpoint idempotent.

#### 5. Describe a time you faced a major bug.
During development, VS Code threw compiler errors because the Lombok annotation processor was missing. I solved this by configuring the processor explicitly inside `pom.xml`.

#### 6. Why did you choose a rule-based priority engine instead of an ML model?
A rule-based engine is deterministic, transparent, and easy to debug. It serves as a solid foundation that can later be replaced with an ML model without changing the database or client endpoints.

#### 7. How did you manage your time during this project?
I used my own task manager to prioritize core backend features, database design, frontend integration, and styling updates.

#### 8. How did you verify your implementation?
I wrote integration tests, monitored startup logs, and verified endpoints using Postman.

#### 9. What was the most challenging part of the project?
Designing the multi-segment SVG donut chart without external libraries was challenging. I had to calculate segment coordinates and cumulative stroke offsets manually.

#### 10. What did you learn from this project?
I gained experience in relational data integrity, Spring Boot task scheduling, custom data visualization, and building clean, modular architectures.

---

### Backend & Spring Boot Questions (11-25)

#### 11. How does Spring Boot's dependency injection work?
Spring Boot uses inversion of control (IoC). It scans classes annotated with `@Component`, `@Service`, or `@Repository` at startup, registers them as beans, and injects dependencies using constructor injection.

#### 12. What does `@Transactional` do?
It wraps a method in a database transaction. If the method throws a runtime exception, the transaction is rolled back, ensuring data consistency.

#### 13. How does `@Scheduled(cron = "0 0 0 * * *")` execute?
It runs a background task at midnight daily, using a cron expression format (Seconds, Minutes, Hours, Day of Month, Month, Day of Week).

#### 14. What is the difference between `@RestController` and `@Controller`?
`@RestController` combines `@Controller` and `@ResponseBody`. It automatically serializes return values into JSON responses.

#### 15. Why use DTOs instead of exposing JPA entities?
DTOs decouple the API contract from the database schema, protecting internal data structures and reducing payload sizes.

#### 16. What is the purpose of `@RestControllerAdvice`?
It acts as a global exception interceptor, allowing us to catch exceptions across all controllers and return standardized JSON responses.

#### 17. How does `@Valid` work?
It tells Spring Boot to run JSR-380 validation checks on incoming request bodies before executing controller methods.

#### 18. What is the difference between `@PrePersist` and database default values?
`@PrePersist` runs within the application layer before Hibernate saves an entity, while database defaults are applied by the database itself during insertion.

#### 19. How did you configure CORS?
I registered origins globally by implementing `WebMvcConfigurer` and configuring `allowedOrigins` inside a centralized `CorsConfig` class.

#### 20. What is Lombok, and how does it save code boilerplate?
Lombok is a compile-time annotation library. It automatically generates getters, setters, constructors, and log variables.

#### 21. How do you handle `@NotBlank` validation errors?
Spring Boot throws a `MethodArgumentNotValidException`. Our global exception handler catches it, extracts validation messages, and returns a 400 Bad Request response.

#### 22. Why choose constructor injection over field injection?
Constructor injection enables immutability, guarantees required dependencies are present on instantiation, and simplifies mock testing.

#### 23. What is the role of the `@Repository` annotation?
It registers a class as a data access component and translates database-specific exceptions into Spring's data access hierarchy.

#### 24. How does Hibernate's `ddl-auto=update` behave?
It scans JPA annotations on startup and automatically updates the database schema to match the entity classes.

#### 25. What is SQL injection, and how does JPA prevent it?
SQL injection occurs when unsanitized user inputs are executed as database queries. JPA repositories use prepared statements that parameterize and sanitize inputs automatically.

---

### Database & JPA Questions (26-38)

#### 26. Explain the relationships between `tasks`, `routine_tasks`, and `daily_logs`.
* `tasks` is an independent table.
* `routine_tasks` and `daily_logs` have a 1-to-many relationship, where a single routine definition maps to multiple daily logs.

#### 27. What is a unique constraint, and why is it used on `daily_logs`?
A unique constraint on `(routine_task_id, log_date)` ensures that a routine task can have at most one log entry per calendar day, preventing duplicate entries.

#### 28. What is database indexing, and where is it used?
An index is a data structure that speeds up query performance. I added an index on `(routine_task_id, log_date)` in `daily_logs` to optimize daily routine lookups.

#### 29. Explain the soft delete pattern.
A soft delete marks a record as deleted (e.g., `isDeleted = true`) instead of deleting the row. This hides the record from active lists while preserving historical data.

#### 30. What is a foreign key, and what is its role?
A foreign key establishes a link between two tables, ensuring referential integrity by requiring values in one table to exist in the referenced table.

#### 31. What is the difference between Lazy and Eager loading?
* **Eager Loading**: Fetches associated relationships immediately when the entity is loaded.
* **Lazy Loading**: Delays fetching associated relationships until they are explicitly accessed, reducing initial query overhead.

#### 32. Explain the N+1 select problem in JPA.
It occurs when a query fetches parent entities, and then runs additional individual queries to fetch children for each parent, resulting in N+1 database hits.

#### 33. How does `@JoinColumn` configure a relation?
It specifies the foreign key column name in the database table that references the parent table.

#### 34. What is ACID compliance?
It stands for Atomicity, Consistency, Isolation, and Durability, guaranteeing reliable transaction processing.

#### 35. Explain normalization.
Normalization organizes database columns and tables to reduce redundancy and improve data integrity.

#### 36. Why use `GenerationType.IDENTITY`?
It delegates primary key generation to the database's auto-increment feature.

#### 37. What is the difference between `LocalDate`, `LocalTime`, and `LocalDateTime`?
* `LocalDate`: Represents a calendar date (yyyy-MM-dd).
* `LocalTime`: Represents a specific time (HH:mm:ss).
* `LocalDateTime`: Combines date and time without timezone offsets.

#### 38. How does `@PrePersist` help set creation dates?
It automatically sets the `createdAt` timestamp in the application layer before the record is saved.

---

### React & Frontend Questions (39-50)

#### 39. What is a Virtual DOM?
React uses a lightweight representation of the real DOM. When state changes, React compares the virtual DOM with a new state tree and updates only the modified nodes.

#### 40. Why did you use `useEffect`?
To perform side effects (such as fetching prioritized tasks or yesterday's routines) when a component mounts or when specific dependencies change.

#### 41. How does state preservation work with tab switching?
By using CSS `display: none/block` styles rather than conditionally rendering components. This keeps components mounted, preserving form inputs.

#### 42. Explain the SVG donut math calculations.
I calculated segment arc lengths by dividing duration minutes by the total day minutes (1440) and multiplying by the circle's circumference:
```javascript
const arcLength = (minutes / totalMinutes) * circumference;
```

#### 43. What is the purpose of `stroke-dashoffset`?
It shifts the starting point of the SVG stroke, allowing us to stack segments sequentially around the circle.

#### 44. What is Axios, and why is it preferred over fetch?
Axios is a promise-based HTTP client that handles JSON serialization automatically, provides interceptors, and simplifies error handling.

#### 45. What is the role of keys in React list rendering?
Keys help React identify which items have changed, been added, or been removed, ensuring efficient DOM updates.

#### 46. What is optimistic UI updating?
An optimistic UI update changes the UI state immediately, assuming the server request will succeed. If the request fails, the UI rolls back to the previous state.

#### 47. What is HMR in Vite?
Hot Module Replacement updates modified modules in the browser during development without reloading the entire page, preserving application state.

#### 48. How do you handle inline validation errors in React?
I catch validation errors in the catch block of form submission handlers, save them to state, and display them under their respective inputs.

#### 49. What is glassmorphism in CSS?
A design style featuring transparent panels, blurred backgrounds (`backdrop-filter: blur()`), and subtle borders to create a glass-like effect.

#### 50. How did you structure the CSS variables?
I defined color theme tokens centrally under the `:root` pseudo-class in `index.css` to maintain visual consistency across all components.

---

## 23. Explain Like I'm the Developer

### Why did you build this project?
I built this project to solve decision fatigue and task tracking friction. Passive to-do lists don't tell you what to do next. I wanted to design an intelligent scheduler that prioritized tasks dynamically and automated recurring daily routines.

### What problem does it solve?
It solves decision fatigue by automatically prioritizing tasks based on urgency, importance, and workload. It also eliminates the need to manually reset daily routines, tracking them by hours utilized instead of simple task counts.

### Why did you choose this architecture?
I used a 3-tier layered architecture (Controller, Service, Repository, Entity, DTO) to maintain a clean separation of concerns. This ensures that changes to the database schema or API contract do not impact the business logic layer.

### Why MySQL?
The daily routine tracker requires structured tables, foreign keys, and unique constraints (e.g., mapping `RoutineTask` to `DailyLog`). MySQL provides ACID compliance and the indexing support needed for reliable log lookups.

### Why React?
React's virtual DOM updates the UI efficiently in real time. This allowed me to build an animated SVG donut chart that updates dynamically as routines are completed.

### What challenges did you face?
I faced compilation issues when integrating Lombok, resolved by configuring the processor in `pom.xml`. I also refactored priority scores to be calculated dynamically in memory to prevent stale database values.

### What was your contribution?
I designed and developed the entire application, writing the Spring Boot backend, implementing the React frontend, designing the database, and writing the custom SVG chart math.

### What would you improve?
I would implement Redis caching for daily stats queries and allow users to configure their own sleep hours in their profile.

### What did you learn?
I gained hands-on experience in database optimization, scheduled tasks, custom SVG math, and building clean, modular full-stack applications.

---

## 24. Learning Outcomes

* **Clean Architecture**: Mastered the separation of concerns across layered architectures.
* **Database Optimization**: Implemented indexes, unique constraints, and soft deletes.
* **Automated Schedulers**: Configured cron-based background tasks with `@Scheduled`.
* **State Management**: Managed complex UI states and custom SVG offsets in React.
* **Error Handling & Validation**: Centralized validations and structured API responses.
* **Testing & Debugging**: Resolved compilation and compiler configurations (e.g., Lombok processors).
