# Smart Task Manager with Rule-Based Prioritization

<p align="center">
  <img src="https://img.shields.io/badge/Java-17-orange.svg?style=flat&logo=java" alt="Java 17">
  <img src="https://img.shields.io/badge/Spring_Boot-3.x-green.svg?style=flat&logo=spring" alt="Spring Boot 3.x">
  <img src="https://img.shields.io/badge/React-19.x-blue.svg?style=flat&logo=react" alt="ReactJS">
  <img src="https://img.shields.io/badge/MySQL-8.0-blue.svg?style=flat&logo=mysql" alt="MySQL">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=flat" alt="MIT License">
</p>

---

## 📖 Overview & Metadata

* **Project Title**: Smart Task Manager with Rule-Based Prioritization
* **Developer**: Vilesh Rajath G V
* **College**: Dayananda Sagar College of Engineering, Bengaluru
* **Branch**: Information Science Engineering (B.E., 2026)
* **Tech Stack**: Java 17, Spring Boot 3.x, ReactJS, MySQL, REST APIs

---

## 📌 Table of Contents
1. [💡 Problem Statement](#-problem-statement)
2. [🚀 How the Idea Developed](#-how-the-idea-developed)
3. [🏗️ Project Architecture](#%EF%B8%8F-project-architecture)
4. [📁 Folder Structure](#-folder-structure)
5. [🧬 Key Annotations Used](#-key-annotations-used)
6. [🧮 Priority Engine — Rule-Based Logic](#-priority-engine--rule-based-logic)
7. [🔄 Daily Routine Tracker — How It Works](#-daily-routine-tracker--how-it-works)
8. [🔌 REST API Endpoints](#-rest-api-endpoints)
9. [🗄️ Database Schema](#%EF%B8%8F-database-schema)
10. [⚙️ Application Workflow — Start to Finish](#%EF%B8%8F-application-workflow--start-to-finish)
11. [🎓 Concepts & Skills Demonstrated](#-concepts--skills-demonstrated)
12. [💻 How to Run Locally](#-how-to-run-locally)
13. [📄 Resume Bullets](#-resume-bullets)
14. [🤝 Connect with Me](#-connect-with-me)

---

## 💡 Problem Statement

In today's fast-paced environment, individuals managing multiple tasks daily often face decision fatigue when deciding which task to tackle first. Traditional task management tools, such as basic to-do lists, allow users to record and track tasks, but offer no intelligent help in deciding priority. Users are forced to manually judge urgency and importance, which often results in missed deadlines, high-stress situations, and inefficient time utilization.

Beyond one-off deadline-driven tasks, users who follow daily routines encounter another critical friction point: they repeat a set of habits (morning workout, deep work sessions, meals, reading) every day. In standard task management systems, these tasks are either completely wiped at the end of the day or clutter the active workspace. This leaves users manually resetting checklists or re-entering the same tasks every morning, causing tracking fatigue and eventual drop-off.

This project solves both issues through a two-module solution:
1. **Rule-Based Priority Task Manager**: Ranks deadline-driven tasks dynamically based on Urgency, Importance, and Workload metrics, immediately pointing out what needs attention.
2. **Daily Routine Tracker**: Automates recurring daily habits, resets daily progress at midnight, tracks hours utilized out of 16 available hours, and carries over incomplete tasks from the previous day.

---

## 🚀 How the Idea Developed

The project began as a standard backend-focused task manager supporting basic CRUD operations over REST APIs. However, the first design decision was to introduce something beyond simple storage—a dynamic prioritization engine. We designed a weighted formula to calculate a priority score based on three properties:
* **Deadline proximity (urgency)**
* **User-set importance level (HIGH/MEDIUM/LOW)**
* **Workload density on the same day (number of tasks sharing the same deadline)**

This rule-based approach was deliberately chosen over machine learning models for Phase 1. It is transparent, fully explainable, deterministic, and easy to debug. The backend was modularized such that the core priority calculator can later be substituted with a regression or classification model without disrupting client APIs.

Phase 2 (the Daily Routine Tracker) arose from a separate recurring workflow issue. We needed a daily checklist that auto-resets at midnight but keeps historical execution logs, measures performance in hours instead of task counts, and rolls over yesterday's skipped items. This led to a separate module featuring a pure SVG donut graph that monitors completed, remaining, free, and sleep hours within a 24-hour cycle.

---

## 🏗️ Project Architecture

The application is structured as a clean 3-tier architecture:

```
┌────────────────────────────────────────────────────────┐
│             Tier 1: Presentation Layer                 │
│              ReactJS + Vite (Web UI)                   │
└───────────────────────────┬────────────────────────────┘
                            │ REST APIs
┌───────────────────────────▼────────────────────────────┐
│              Tier 2: Application Layer                 │
│            Spring Boot 3.x (Web Services)              │
└───────────────────────────┬────────────────────────────┘
                            │ Spring Data JPA
┌───────────────────────────▼────────────────────────────┐
│                 Tier 3: Data Layer                     │
│                MySQL Relational DB                     │
└────────────────────────────────────────────────────────┘
```

* **Tier 1 - Presentation Layer**: ReactJS web application built on Vite. Components are partitioned into the Priority Task Manager (`components/` folder) and the Daily Routine Tracker (`routine/` folder). Both modules share a layout shell with a pill-shaped switcher that preserves tab state by using CSS `display` controls instead of component unmounting.
* **Tier 2 - Application Layer**: Spring Boot 3.x REST API organized in a clean object-oriented package structure. Business logic is placed strictly in the service layer, keeping controllers focused on routing and validation.
* **Tier 3 - Data Layer**: Relational schema on MySQL containing three tables: `tasks`, `routine_tasks`, and `daily_logs` to maintain logs separately and prevent database bloat.

---

## 📁 Folder Structure

### Backend (com.taskmanager)
```
com/taskmanager/
│
├── TaskManagerApplication.java
│
├── config/
│   ├── CorsConfig.java
│   └── DataSeeder.java
│
├── controller/
│   ├── TaskController.java
│   └── RoutineController.java
│
├── dto/
│   ├── TaskRequestDTO.java
│   ├── TaskResponseDTO.java
│   ├── RoutineTaskRequestDTO.java
│   ├── RoutineTaskResponseDTO.java
│   └── DailyStatsDTO.java
│
├── entity/
│   ├── Task.java
│   ├── Importance.java (Enum: LOW, MEDIUM, HIGH)
│   ├── TaskStatus.java (Enum: PENDING, IN_PROGRESS, COMPLETED)
│   ├── RoutineTask.java
│   └── DailyLog.java
│
├── exception/
│   ├── ResourceNotFoundException.java
│   ├── RoutineTaskNotFoundException.java
│   ├── DailyLogNotFoundException.java
│   ├── DuplicateLogException.java
│   └── GlobalExceptionHandler.java
│
├── repository/
│   ├── TaskRepository.java
│   ├── RoutineTaskRepository.java
│   └── DailyLogRepository.java
│
└── service/
    ├── TaskService.java
    ├── PriorityService.java
    ├── RoutineTaskService.java
    └── DailyResetService.java
```

### Frontend
```
frontend/
│
├── index.html
├── vite.config.js
├── package.json
│
└── src/
    ├── App.jsx
    ├── index.css
    │
    ├── components/
    │   ├── TaskForm.jsx
    │   ├── TaskList.jsx
    │   └── TaskCard.jsx
    │
    ├── routine/
    │   ├── RoutineView.jsx
    │   ├── RoutineForm.jsx
    │   ├── RoutineTaskCard.jsx
    │   ├── RoutineProgress.jsx
    │   └── YesterdayBanner.jsx
    │
    └── services/
        └── api.js
```

---

## 🧬 Key Annotations Used

### JPA / Hibernate Annotations
* `@Entity`: Marks a Java class as a persistent database entity mapping to a table.
* `@Table(name="...")`: Specifies the exact database table name. Can define constraints and indexes.
* `@Id`: Declares the primary key field.
* `@GeneratedValue(strategy=GenerationType.IDENTITY)`: Configures database auto-increment identity columns.
* `@Column(...)`: Customizes mapping details (e.g. `nullable`, `name`, `length`).
* `@Enumerated(EnumType.STRING)`: Stores enums as strings in the database rather than ordinal integers.
* `@ManyToOne`: Marks a many-to-one relationship (foreign key mapping).
* `@JoinColumn`: Defines the foreign key column name.
* `@PrePersist`: Lifecycle callback that executes logic (e.g., setting creation timestamps) before saving.
* `@UniqueConstraint`: Enforces uniqueness across a combination of database columns.

### Spring Boot Annotations
* `@SpringBootApplication`: Combines configuration, component scanning, and auto-configuration.
* `@RestController`: Simplifies REST API development by combining `@Controller` and `@ResponseBody`.
* `@RequestMapping("/...")`: Configures routing paths at the class level.
* `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`, `@PatchMapping`: Maps HTTP methods to endpoint methods.
* `@PathVariable`: Binds URI template variables to method parameters.
* `@RequestBody`: Deserializes JSON payloads into Java domain objects.
* `@CrossOrigin`: Configures CORS allowances for development ports.
* `@Service`: Annotates the business logic layer.
* `@Repository`: Annotates components handling data access, enabling database exception translation.
* `@Autowired`: Performs dependency injection (constructor injection is preferred).
* `@Transactional`: Binds methods to transactional contexts, rolling back modifications on runtime errors.
* `@Scheduled(cron="...")`: Runs methods on cron-driven backgrounds.
* `@EnableScheduling`: Activates scheduled task execution.

### Validation Annotations
* `@NotBlank`: Checks that a character sequence is not null and has at least one non-whitespace character.
* `@NotNull`: Restricts fields from being null.
* `@Min(value)` / `@Max(value)`: Enforces numerical bounds on numerical fields.
* `@Valid`: Triggers bean validation on request payloads inside controllers.

### Lombok Annotations
* `@Data`: Generates boilerplate code (getters, setters, `toString`, `equals`, `hashCode`).
* `@NoArgsConstructor`: Generates a no-argument constructor.
* `@AllArgsConstructor`: Generates a constructor containing all class properties.
* `@Builder`: Provides clean object instantiations via the builder pattern.

### Exception Handling Annotations
* `@RestControllerAdvice`: Marks the class as a global interceptor for REST exceptions.
* `@ExceptionHandler(...)`: Declares a method that catches and handles specific exception classes.

---

## 🧮 Priority Engine — Rule-Based Logic

The `PriorityService` calculates a dynamic `priorityScore` for each task using a weighted formula. It runs on every request for prioritized tasks.

$$\text{Priority Score} = (0.5 \times \text{Urgency}) + (0.35 \times \text{Importance}) + (0.15 \times \text{Workload})$$

### Scoring Components

#### 1. Urgency Score (Based on days remaining to deadline)
* Overdue or due today ($\le 0$ days): **100**
* Due tomorrow ($1$ day): **90**
* Due in 2–3 days: **70**
* Due in 4–7 days: **40**
* Due in 8+ days: **10**

#### 2. Importance Score
* HIGH: **50**
* MEDIUM: **30**
* LOW: **10**

#### 3. Workload Score (Density of tasks sharing the same deadline)
* 4 or more tasks on the same day: **30**
* 2–3 tasks on the same day: **15**
* 0–1 tasks on the same day: **0**

### Priority Badging on UI
* **Score > 60**: Red (High Priority)
* **Score 30–60**: Yellow (Medium Priority)
* **Score < 30**: Green (Low Priority)

---

### Worked Examples

* **Task A**: Due tomorrow (Urgency: 90), HIGH Importance (50), 2 tasks share the same deadline (Workload: 15).
  $$\text{Score} = (0.5 \times 90) + (0.35 \times 50) + (0.15 \times 15) = 45 + 17.5 + 2.25 = 64.75 \rightarrow \mathbf{\color{red}Red\ Badge}$$
* **Task B**: Due in 5 days (Urgency: 40), LOW Importance (10), 0 tasks share the same deadline (Workload: 0).
  $$\text{Score} = (0.5 \times 40) + (0.35 \times 10) + (0.15 \times 0) = 20 + 3.5 + 0 = 23.5 \rightarrow \mathbf{\color{green}Green\ Badge}$$

---

## 🔄 Daily Routine Tracker — How It Works

The Daily Routine Tracker manages recurring daily habits through five features:

### 1. Daily Reset Mechanism
A Spring `@Scheduled` job runs at midnight daily (`cron = "0 0 0 * * *"`). It checks active routines (`isDeleted = false`) and creates a new `DailyLog` entry for tomorrow with `completed = false`. When the user wakes up, their routine list is ready without any re-entry.

### 2. Hours-Based Progress Tracking
Instead of counting tasks (where 5/10 tasks = 50%), progress is calculated in hours:
* **Total available hours**: 16 hrs (24 hrs minus 8 hrs sleep).
* **Sleep**: Hardcoded 8 hrs (always shown as a locked segment).
* **Planned minutes**: Sum of durations of all routines.
* **Completed minutes**: Sum of durations of all completed logs.
* **Free minutes**: `16 hrs (960 mins) - Planned minutes` (capped at 0).
* **Utilization**: $\frac{\text{Completed Minutes}}{16 \text{ hrs} \times 60 \text{ mins}} \times 100\%$

### 3. Real-Time SVG Donut Graph
A custom-built SVG donut ring chart (rendered without external chart libraries) divides a 24-hour cycle into 4 segments:
* **Green**: Completed hours
* **Amber**: Remaining planned hours
* **Grey**: Free/Unplanned hours
* **Dark Blue**: Locked Sleep segment (8 hrs)

The center text updates dynamically to show `"X.X / 16 hrs utilized today"`, animating segment offsets smoothly using CSS transitions.

### 4. Carry Over Feature
Any incomplete tasks from yesterday appear in a collapsible banner. Users can carry tasks over individually or all at once. Carried over tasks appear in today's view with an amber **Carried Over** badge.

### 5. Soft Delete
Deleting a routine marks `isDeleted = true` in the database. This removes the task from active dashboards while keeping historical `daily_logs` intact for record-keeping.

---

## 🔌 REST API Endpoints

### Priority Task Manager (`/api/tasks`)

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/tasks` | Create a new priority task | 201 Created |
| **GET** | `/api/tasks` | Get all tasks (unsorted) | 200 OK |
| **GET** | `/api/tasks/prioritized` | Get all tasks sorted by priority score (desc) | 200 OK |
| **GET** | `/api/tasks/{id}` | Get a single task by ID | 200 OK |
| **PUT** | `/api/tasks/{id}` | Update task details | 200 OK |
| **DELETE** | `/api/tasks/{id}` | Delete a task | 200 OK / 204 |
| **PATCH** | `/api/tasks/{id}/status` | Update task status (Pending, Completed, etc.) | 200 OK |

### Daily Routine Tracker (`/api/routine`)

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/routine/tasks` | Add a new routine task definition | 201 Created |
| **GET** | `/api/routine/today` | Fetch today's incomplete/completed tasks + stats | 200 OK |
| **PATCH** | `/api/routine/{id}/complete` | Mark today's log entry as completed | 200 OK |
| **DELETE** | `/api/routine/{id}` | Soft delete routine task | 204 No Content |
| **GET** | `/api/routine/yesterday/incomplete` | Fetch yesterday's incomplete routines | 200 OK |
| **POST** | `/api/routine/carryover/{id}` | Carry over a single task from yesterday to today | 200 OK |
| **POST** | `/api/routine/carryover/all` | Carry over all yesterday's incomplete routines | 200 OK |
| **GET** | `/api/routine/stats/today` | Fetch today's hours stats | 200 OK |

---

## 🗄️ Database Schema

```
┌──────────────────────────────────┐
│              tasks               │
├──────────────────────────────────┤
│ id: BIGINT (PK, AUTO_INCREMENT)  │
│ title: VARCHAR(255)              │
│ description: TEXT                │
│ deadline: DATE                   │
│ importance: ENUM                 │
│ status: ENUM                     │
│ priority_score: DOUBLE           │
│ created_at: TIMESTAMP            │
└──────────────────────────────────┘

┌──────────────────────────────────┐
│          routine_tasks           │
├──────────────────────────────────┤
│ id: BIGINT (PK, AUTO_INCREMENT)  │
│ title: VARCHAR(255)              │
│ start_time: TIME                 │
│ expected_duration: INT           │
│ created_at: TIMESTAMP            │
│ is_deleted: BOOLEAN              │
└──────────────────────────────────┘
                 │ 1
                 │
                 │ 1..*
┌──────────────────────────────────┐
│            daily_logs            │
├──────────────────────────────────┤
│ id: BIGINT (PK, AUTO_INCREMENT)  │
│ routine_task_id: BIGINT (FK)     │
│ log_date: DATE                   │
│ completed: BOOLEAN               │
│ carried_over: BOOLEAN            │
│ completed_at: TIMESTAMP          │
└──────────────────────────────────┘
  * Unique index on (routine_task_id, log_date)
```

---

## ⚙️ Application Workflow — Start to Finish

### Priority Task Manager Workflow
1. **User Loads App**: The browser requests frontend assets from Vite.
2. **Tab Initialization**: `App.jsx` loads, defaulting to the Priority Tasks tab.
3. **Query Execution**: `TaskList` calls `GET /api/tasks/prioritized` via Axios.
4. **Endpoint Resolution**: `TaskController.getPrioritizedTasks()` intercepts the request.
5. **Business Logic Processing**: `TaskService` reads all uncompleted tasks from MySQL.
6. **Dynamic Scoring**: For each task, `PriorityService` calculates its urgency, importance, and workload to return a priority score.
7. **Sorting**: The service sorts tasks by priority score in descending order.
8. **DTO Mapping & Response**: Entities are mapped to `TaskResponseDTO` and returned as a JSON list.
9. **UI Rendering**: React maps this array to render `TaskCard` elements, showing color-coded priority badges.
10. **Action Handling**: Marking a task complete triggers a `PATCH` request. The task animates and is filtered out of the list.

### Daily Routine Tracker Workflow
1. **Toggle Switch**: The user switches the tab to "Daily Routine". `RoutineView` renders.
2. **Mount Fetching**: Axios fires `GET /api/routine/today` to retrieve today's logs and stats.
3. **Visual Representation**: `RoutineProgress` renders the SVG donut based on the stats payload.
4. **Yesterday Banner Check**: `YesterdayBanner` queries for yesterday's incomplete tasks, expanding if any exist.
5. **Adding Routine**: Creating a task sends a `POST` request to `/api/routine/tasks`. This saves the definition and immediately creates today's `DailyLog` entry.
6. **Routine Completion**: Checking a task complete sends a `PATCH` request to `/api/routine/{id}/complete`. The task moves to the completed column and the donut chart updates.
7. **Midnight Reset**: The Spring boot scheduler triggers `DailyResetService.resetDaily()` at midnight, seeding logs for tomorrow's routines.
8. **Rolling Forward**: The next morning, incomplete routines appear in the collapsible banner. Clicking "Carry Over" creates today's log with `carriedOver=true` and displays the task with a carried over badge.

---

## 🎓 Concepts & Skills Demonstrated

### Backend Concepts
* **Layered OOP Architecture**: Separation of concerns across Controller, DTO, Service, Entity, and Repository classes.
* **Spring Data JPA**: Relational database mapping, custom query definitions, and persistence lifecycle hooks.
* **Deterministic Algorithm Design**: Weighted rule-based calculations to prioritize business logic transparently.
* **Asynchronous Scheduling**: Cron-scheduled automation routines.
* **API Validation**: Payload validation using validation constraints.
* **Global Exception Handling**: Mapping exceptions to standard HTTP error responses.
* **Soft Deletion**: Preserving relational logging history while updating UI states.

### Frontend Concepts
* **State Management**: Managing dashboard states and form elements using React hooks.
* **Custom Data Visualization**: Pure SVG donut charts using `stroke-dasharray` and `stroke-dashoffset` transitions.
* **Glassmorphic UI Theming**: Transparent panels, backdrop filters, shadows, and dark mode color palettes.
* **Conditional Layout Toggling**: Using CSS display rules to preserve component states across tab switches.
* **Optimistic UI Updates**: Updating local UI states immediately for a responsive user experience.
* **Environment Configuration**: Decoupling API target URLs from build assets.

---

## 💻 How to Run Locally

### Prerequisites
* Java 17 or higher
* Maven
* MySQL Server (running on `localhost:3306`)
* Node.js & npm

### Setup Steps

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/VileshRajath-GV/smart-task-manager.git
   cd smart-task-manager
   ```

2. **Create the Database**:
   Log into MySQL and execute:
   ```sql
   CREATE DATABASE taskmanager_db;
   ```

3. **Configure Application Properties**:
   Open `backend/src/main/resources/application.properties` and update your database credentials:
   ```properties
   spring.datasource.username=your_mysql_username
   spring.datasource.password=your_mysql_password
   ```

4. **Launch the Backend**:
   Navigate to the backend directory and run:
   ```bash
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   Wait until the console logs confirm that the server is listening on port 8080.

5. **Launch the Frontend**:
   Open a new terminal, navigate to the frontend directory, and run:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

6. **Access the App**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📄 Resume Bullets

### Smart Task Manager with Rule-Based Prioritization
*Java 17 | Spring Boot 3.x | ReactJS | MySQL | REST APIs | Git*

* **System Design & OOP Design**: Developed a full-stack task management system using REST APIs and OOP-based backend design with clean separation across entity, repository, service, controller, and DTO layers.
* **Weighted Scoring Engine**: Implemented a rule-based prioritization engine that dynamically ranks tasks using a weighted formula based on deadline proximity, importance level, and same-day workload—recalculated in real time on every request.
* **Automated Scheduler**: Built a Daily Routine Tracker module with automatic midnight resets via Spring `@Scheduled`, hours-based progress tracking, real-time animated SVG donut graphs, and a carry-over feature for incomplete tasks.
* **Relational Schema & Tuning**: Designed a MySQL schema with 3 normalized tables, foreign key relationships, unique constraints, and indexes for optimized daily log lookups.
* **Interactive Frontend UI**: Built a responsive ReactJS frontend with a glassmorphic dark UI, real-time updates, color-coded priority badges, and a dual-module toggle between Priority Tasks and Daily Routine views.

---

## 🤝 Connect with Me

* **Developer**: Vilesh Rajath G V
* **Email**: [vileshrajath@gmail.com](mailto:vileshrajath@gmail.com)
* **LinkedIn**: [linkedin.com/in/vilesh-rajath-g-v](https://linkedin.com/in/vilesh-rajath-g-v)
* **GitHub**: [github.com/VileshRajath-GV](https://github.com/VileshRajath-GV)
