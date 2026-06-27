# Project Documentation: Smart Task Manager with Rule-Based Prioritization

**Developer**: Vilesh Rajath G V  
**College**: Dayananda Sagar College of Engineering, Bengaluru  
**Branch**: Information Science Engineering (B.E., 2026)  
**Tech Stack**: Java 17, Spring Boot 3.x, ReactJS, MySQL, REST APIs

---

## 💡 Situation: The Real Problem

Standard task managers and to-do lists are passive. They act as digital paper, storing tasks but delegating the cognitive load of organizing them back to the user. This design leads to several major pain points in everyday workflows:

### ⚠️ Pain Point 1: Decision Paralysis Under Workload
When a user opens a dashboard containing 10 or more active tasks—for example, preparing a project slides deck, reviewing a pull request, replying to client emails, and picking up groceries—traditional task lists show all items with equal visual hierarchy. The user is forced to waste cognitive energy deciding which task to start first. This decision paralysis often leads to procrastination, stress, and inefficient switching between tasks.

### ⚠️ Pain Point 2: Lack of Priority Intelligence in Passive Tools
Common tools (like Google Tasks or basic check-off lists) sort items alphabetically, chronologically by entry date, or manually via drag-and-drop. They do not calculate how close a deadline is, how important a task is relative to other items, or how congested a particular day's workload is. Consequently, urgent items sit unattended at the bottom of the list while users spend valuable energy working on non-urgent, low-importance tasks.

### ⚠️ Pain Point 3: Daily Routine Re-Entry Fatigue
Users following daily routines (morning exercise, deep work blocks, reading sessions, meals) face a frustrating bottleneck: standard trackers require them to re-enter the same tasks every single day. If they use a static checklist, the tasks never reset to incomplete without manual intervention. Neither approach measures progress in terms of time. For instance, completing 5 out of 10 tasks might mean finishing 7 hours of high-impact deep work, or it could mean finishing 2 hours of trivial tasks; simple task counts tell us nothing about actual time utilization.

### ⚠️ Pain Point 4: No Visibility into Time Allocation
A productive day comprises approximately 16 available hours (assuming 8 hours of sleep). Most productivity systems measure task quantity (e.g., "6 tasks completed") rather than hours utilized. If those 6 completed tasks only took 1.5 hours in total, the user has 14.5 hours unaccounted for. Passive tools provide no metrics to help users visualize and optimize these available hours.

### 🚀 What This Project Does Differently
This project solves these problems by combining two modules into a single, unified dashboard:
1. **Rule-Based Prioritization Engine**: Automatically ranks tasks using a multi-factor weighted formula, showing the user exactly what to work on next.
2. **Daily Routine Tracker**: Automates recurring daily tasks by resetting their status at midnight, tracking progress in hours utilized out of 16 available hours, and carrying incomplete items forward to prevent re-entry fatigue.

---

## 🏗️ Task: What Needed to Be Built

My task was to build a clean, full-stack, modular application from the ground up, utilizing Spring Boot and ReactJS. The technical requirements were divided as follows:

### 1. Backend Development
* **REST APIs**: Build robust, typed REST endpoints with Spring Boot to support full CRUD operations, status updates, stats generation, and carry-over actions.
* **Prioritization Engine**: Create a standalone service that calculates priority scores dynamically using a multi-factor formula.
* **Automated Reset Scheduler**: Implement a midnight cron job using Spring's `@Scheduled` annotation to initialize tomorrow's logs for all active routine tasks.
* **Global Exception Handling**: Build a `@RestControllerAdvice` class to catch exceptions globally and map them to clean HTTP responses (404 for missing resources, 400 for validation errors, 409 for duplicate log attempts).
* **Validation & Security**: Implement input validation using Bean Validation annotations (`@NotBlank`, `@Min`, `@Max`, `@Future`, `@NotNull`) and configure CORS to allow requests from the React development ports.

### 2. Frontend Development
* **Component Architecture**: Build a responsive ReactJS application. Partition the code cleanly into a Priority Task Manager module (`components/` folder) and a Daily Routine Tracker module (`routine/` folder).
* **Dual-View State Preservation**: Implement a pill-toggle view switcher in `App.jsx` using CSS `display: none/block` styles, preventing React from unmounting the inactive view and losing its input state.
* **Custom SVG Visualization**: Write a pure SVG donut graph without external libraries to visualize the four daily categories (Completed, Remaining, Free, and Sleep).
* **API Integration**: Set up centralized Axios configurations to cleanly connect the frontend to the Spring Boot REST API.

### 3. Database Design
* **Relational Schema**: Design a normalized database on MySQL containing three tables: `tasks`, `routine_tasks`, and `daily_logs`.
* **Data Integrity**: Enforce foreign keys, cascade settings, unique constraints, and indexes on the logging table to guarantee that each task can have only one log entry per calendar day.
* **Soft Delete Pattern**: Implement soft deletes (`isDeleted = true`) on routines to ensure that deleting a routine doesn't cascade-delete historical log entries.

---

## ⚙️ Action: What I Actually Did

Here is a detailed breakdown of the technical decisions and engineering implementations made during the project's development.

### Action 1: Layered OOP Backend Architecture
I chose a 3-tier layered architecture over a simplified single-class design to ensure separation of concerns:

```
[Controller] ────> [DTO] ────> [Service] ────> [Repository] ────> [MySQL]
```

* **Controller Layer**: Decodes JSON inputs, triggers validation (`@Valid`), manages REST routing, and returns HTTP responses.
* **Service Layer**: Coordinates transactional boundaries, executes business rules, and performs domain-to-DTO mapping.
* **Repository Layer**: Extends `JpaRepository` and handles database access using optimized queries.
* **DTO Layer**: Decouples entities from the public API contract, preventing private database schemas from being exposed directly to the client.

### Action 2: Designing the Priority Scoring Engine
To solve decision paralysis, I built a `PriorityService` that calculates a task's priority using a weighted formula:

$$\text{Priority Score} = (0.5 \times \text{Urgency}) + (0.35 \times \text{Importance}) + (0.15 \times \text{Workload})$$

I assigned the weights based on the following engineering rationale:

* **Urgency (0.50 Weight)**: Deadline proximity is the most objective, non-negotiable metric. I modeled this as a step function:
  * Overdue or due today ($\le 0$ days remaining): **100**
  * Due tomorrow ($1$ day remaining): **90**
  * Due in 2–3 days: **70**
  * Due in 4–7 days: **40**
  * Due in 8+ days: **10**
* **Importance (0.35 Weight)**: Gives the user control, incorporating their subjective judgment into the system. Importance levels map as follows:
  * HIGH: **50**
  * MEDIUM: **30**
  * LOW: **10**
* **Workload (0.15 Weight)**: Adjusts the score based on deadline congestion. If a day has a high density of deadlines, the workload score increases, prompting the user to address those tasks early:
  * $\ge 4$ tasks due on the same day: **30**
  * 2–3 tasks due on the same day: **15**
  * 0–1 tasks due on the same day: **0**

The score is calculated dynamically in memory on every prioritized fetch request rather than being stored statically in the database. This is because the Workload Score depends on the current state of *all* tasks, and a static database column would quickly become stale as other tasks are added, completed, or deleted.

### Action 3: Designing the Daily Routine Tracker
To support recurring daily tasks without re-entry fatigue, I made four architectural decisions:

* **Separation of Definition and State**:
  I split the routine schema into two tables: `routine_tasks` (stores the task definition: title, start time, expected duration) and `daily_logs` (stores the daily execution state: date, completion status, carryover status, completion timestamp).
* **Soft Delete Pattern**:
  Instead of deleting routines, `deleteTask()` updates `isDeleted = true`. This hides the routine from future dashboards while preserving all historical daily completion logs.
* **Minutes-Based Calculations**:
  Routines are tracked by expected duration in minutes. Completing a 2-hour workout adds more weight to the utilization graph than completing a 5-minute administrative task, giving a far more accurate representation of daily productivity.
* **Automated Midnight Seeding**:
  I built a `DailyResetService` annotated with `@Scheduled(cron = "0 0 0 * * *")` that automatically checks all active routines at midnight and inserts tomorrow's `DailyLog` entries with `completed = false` and `carriedOver = false`.

### Action 4: Pure SVG Donut Progress Graph
I avoided external charting libraries to keep the bundle size small and maintain full control over styling. I built the progress graph as a pure SVG donut component:

* The total circumference of the donut is calculated as:
  $$C = 2 \times \pi \times r = 2 \times \pi \times 80 \approx 502.65$$
* The circle is divided into 4 segments representing the 24-hour day:
  1. **Completed (Green)**: Sum of completed routine durations.
  2. **Remaining (Amber)**: Sum of incomplete routine durations.
  3. **Free Time (Grey)**: 16 hours minus all planned routine durations (capped at 0).
  4. **Sleep (Dark Blue)**: Hardcoded to 8 hours (480 minutes) as a locked segment.
* The arc lengths are rendered using `strokeDasharray` and cumulative negative offsets in `strokeDashoffset` to stack the segments sequentially:
  ```javascript
  const completedArc = (completedMins / totalMins) * circumference;
  const remainingArc = (remainingMins / totalMins) * circumference;
  const freeArc = (freeMins / totalMins) * circumference;
  const sleepArc = (sleepMins / totalMins) * circumference;

  const completedOffset = 0;
  const remainingOffset = -completedArc;
  const freeOffset = -(completedArc + remainingArc);
  const sleepOffset = -(completedArc + remainingArc + freeArc);
  ```
* I applied CSS transitions (`transition: stroke-dashoffset 0.6s ease`) to animate the donut segments smoothly whenever the stats update.

### Action 5: Carry Over Logic and Idempotency
Yesterday's incomplete tasks are fetched using:
```sql
SELECT dl FROM DailyLog dl WHERE dl.logDate = :yesterday AND dl.completed = false AND dl.routineTask.isDeleted = false
```
When a user carries over a task, the system checks if today's log already exists (which it does if created by the midnight reset). If found, it updates the log's state to `carriedOver = true` and saves it. If the user calls this multiple times, it returns the existing log without creating duplicates, ensuring the operation is fully idempotent.

---

## 🏆 Result: What the Project Achieved

The project successfully delivered a highly functional, responsive, and visually appealing productivity tool.

### Features Delivered

#### Priority Task Manager
* ✅ **Dynamic Prioritization**: Tasks are automatically sorted descending by priority score.
* ✅ **"Up Next" Card**: Highlights the single task with the highest priority score at the top of the dashboard.
* ✅ **Color-Coded Badges**: Color-coded badges (Red, Yellow, Green) denote priority levels.
* ✅ **Input Validation**: Displays field-specific inline error messages for missing titles or invalid deadlines.
* ✅ **Global Exception Handler**: Standardizes error structures across the API.

#### Daily Routine Tracker
* ✅ **Midnight Reset**: Automates daily checklist resets.
* ✅ **Hours-Based Donut Chart**: Visualizes daily utilization out of a 24-hour cycle.
* ✅ **Real-Time Utilisation Text**: Displays *"You've completed X hrs Y mins out of 16 available hours today"* below the graph.
* ✅ **Collapsible Carry Over Banner**: Prompts users to roll over incomplete tasks from yesterday.
* ✅ **Active Workload Warning**: Warns users if their planned routines exceed 16 available hours.
* ✅ **Soft Deletes**: Deletes routines without losing historical progress tracking.

#### UI/UX & Styling
* ✅ **Glassmorphic Dark Theme**: Implements cards with blurred borders and glow effects (`backdrop-filter: blur(12px)`).
* ✅ **Tab Switching**: Toggles views without unmounting, retaining form inputs.
* ✅ **Optimistic UI Updates**: Removes deleted task cards immediately, resolving API requests in the background.

---

### Comparison: Before vs. After

| Metric / Feature | Before This Project | After This Project |
| :--- | :--- | :--- |
| **Task Prioritization** | Manual sorting; no context on deadlines or workloads. | Dynamic prioritization using a transparent, multi-factor scoring algorithm. |
| **Routine Management** | Manual checklist resets or daily re-entry. | Automated midnight resets and historical log preservation. |
| **Progress Visualization** | Simple completed vs. total task counts. | SVG donut chart showing actual hours completed vs. remaining. |
| **Carry Over Action** | Manual copy-pasting of yesterday's incomplete tasks. | Collapsible carry-over banner with single-click roll forwards. |
| **Data Integrity** | Cascade deletes risk losing historical tracking data. | Soft delete patterns preserve routine log history. |

---

## ⚠️ Challenges: What Slowed the Project Down

### Challenge 1: Lombok Annotation Processor Failure
* **The Problem**: During compilation, the build failed with `cannot find symbol` errors across all getters, setters, and constructors in `RoutineTaskService.java` and `DailyResetService.java`.
* **Root Cause**: The `maven-compiler-plugin` was not configured with the Lombok annotation processor path, preventing Lombok from generating boilerplate code during the compile phase.
* **The Fix**: I explicitly configured the `maven-compiler-plugin` inside `pom.xml` and registered Lombok in `annotationProcessorPaths`:
  ```xml
  <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-compiler-plugin</artifactId>
      <configuration>
          <annotationProcessorPaths>
              <path>
                  <groupId>org.projectlombok</groupId>
                  <artifactId>lombok</artifactId>
                  <version>${lombok.version}</version>
              </path>
          </annotationProcessorPaths>
      </configuration>
  </plugin>
  ```
* **Lesson Learned**: In modern Spring Boot builds, Lombok must be configured both as a dependency and in the compiler's annotation processor path to prevent compilation failures.

### Challenge 2: Stale Priority Scores in the Database
* **The Problem**: Initially, the priority score was calculated during task creation and saved as a static column in the database. However, if a user added 3 more tasks to the same deadline day, the workload score of existing tasks became stale.
* **Root Cause**: Storing a value that depends on the state of other records makes it difficult to maintain data consistency.
* **The Fix**: I refactored the prioritization logic to calculate scores dynamically in memory on every prioritized fetch request. The `priority_score` database column is now treated as a transient value and recalculated dynamically during retrieval.
* **Lesson Learned**: Derived values that depend on aggregates should always be calculated dynamically in memory rather than stored statically in the database.

### Challenge 3: Race Conditions and Duplicate Daily Logs
* **The Problem**: During testing, manually carrying over an incomplete task around midnight sometimes created two daily log entries for the same routine task.
* **Root Cause**: The midnight reset job and the manual carry-over action both attempted to write to `daily_logs` concurrently without checking for duplicate entries.
* **The Fix**: I added a unique constraint on `(routine_task_id, log_date)` in the database schema. I then refactored `carryOverTask()` in the service layer to check for existing logs first, making the operation idempotent and throwing a `DuplicateLogException` (409 Conflict) if a log already exists.
* **Lesson Learned**: Enforcing unique constraints at the database level is crucial to maintaining data integrity and preventing race conditions in concurrent environments.

### Challenge 4: CORS Configuration Bloat
* **The Problem**: After connecting the frontend, the browser blocked API calls because the backend only allowed requests from port 3000, while Vite was running on port 5173.
* **Root Cause**: Using `@CrossOrigin` annotations on individual controllers makes CORS configurations difficult to manage and prone to inconsistencies.
* **The Fix**: I created a centralized configuration class implementing `WebMvcConfigurer` to manage CORS rules in one place:
  ```java
  @Configuration
  public class CorsConfig implements WebMvcConfigurer {
      @Override
      public void addCorsMappings(CorsRegistry registry) {
          registry.addMapping("/**")
                  .allowedOrigins("http://localhost:3000", "http://localhost:5173")
                  .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                  .allowedHeaders("*")
                  .allowCredentials(true);
      }
  }
  ```
* **Lesson Learned**: Cross-cutting concerns like CORS should always be managed centrally rather than annotated on individual controllers.

### Challenge 5: SVG Arc Overlaps in the Donut Chart
* **The Problem**: The donut chart rendered incorrectly initially, with segments overlapping and starting from incorrect angles.
* **Root Cause**: The SVG `stroke-dashoffset` behaves as a linear offset into the dash pattern rather than a rotation angle. I was drawing segments without accounting for the accumulated lengths of previous segments.
* **The Fix**: I calculated the offset for each segment by summing the lengths of all previous segments and subtracting this value from the total circumference. This ensured that each segment began exactly where the previous one ended.
* **Lesson Learned**: Building custom data visualizations requires a strong understanding of SVG path mechanics, specifically how stroke patterns and offsets interact.
