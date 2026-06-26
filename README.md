# Smart Task Manager with Rule-Based Prioritization

A full-stack application featuring a real-time prioritizer that ranks tasks based on urgency, importance, and workload overlap.

## Tech Stack

* **Backend**: Java 17, Spring Boot 3.3.0, Spring Data JPA, Spring Web, Hibernate Validation, Lombok
* **Database**: MySQL 8.x
* **Frontend**: ReactJS, Axios, Lucide React, CSS Grid/Flexbox
* **Build Tool**: Maven

---

## 1. Database Setup

1. Make sure your local MySQL server is running on `localhost:3306`.
2. Connect to MySQL using your terminal or client and run the following command to create the database:
   ```sql
   CREATE DATABASE taskmanager_db;
   ```

---

## 2. Backend Setup & Run

1. Open [backend/src/main/resources/application.properties](file:///c:/Users/adhes/OneDrive/Desktop/Smartproject/backend/src/main/resources/application.properties).
2. Update the credentials placeholders with your actual MySQL username and password:
   ```properties
   spring.datasource.username=YOUR_MYSQL_USERNAME
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```
3. Open a terminal in the `backend/` folder.
4. Build the application and download dependencies (the maven wrapper will automate this):
   ```bash
   ./mvnw clean package -DskipTests
   ```
5. Run the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
   *Note: On Windows PowerShell, use `.\mvnw.cmd spring-boot:run`.*

### Data Seeding
On startup, a `DataSeeder` runs automatically. If the `tasks` table is empty, it seeds **5 sample tasks** with varied deadlines and importance levels (Low, Medium, High).

---

## 3. Frontend Setup & Run

1. Open a new terminal in the `frontend/` folder.
2. Install npm dependencies (Axios, Lucide React, Vite plugins, etc.):
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`. The Vite server is locked to port 3000 to match the backend CORS rules.

---

## Priority Engine Logic

The priority score is calculated dynamically on retrieval using the following parameters:

### Step 1: Urgency Score
Urgency is derived from the days remaining until the deadline:
$$daysLeft = deadline - today$$
* $daysLeft \le 0$: **100** points
* $daysLeft = 1$: **90** points
* $daysLeft \le 3$: **70** points
* $daysLeft \le 7$: **40** points
* $daysLeft > 7$: **10** points

### Step 2: Importance Score
Importance maps directly from the enum rating:
* `HIGH`: **50** points
* `MEDIUM`: **30** points
* `LOW`: **10** points

### Step 3: Workload Score
Workload counts how many **other** non-completed tasks in the database share the same deadline:
* $count \ge 4$: **30** points
* $count \ge 2$: **15** points
* $count < 2$: **0** points

### Step 4: Final Formula
$$priorityScore = (0.5 \times urgencyScore) + (0.35 \times importanceScore) + (0.15 \times workloadScore)$$

---

## REST API Documentation (Base Path: `/api/tasks`)

1. **POST** `/api/tasks`
   * Creates a new task.
   * Body: `TaskRequestDTO` (requires `title`, `deadline` [must be in future], and `importance` [LOW, MEDIUM, HIGH]).
   * Returns: `TaskResponseDTO`.
2. **GET** `/api/tasks`
   * Returns all tasks in the database, unsorted.
3. **GET** `/api/tasks/prioritized`
   * Returns all tasks with `status != COMPLETED` sorted by `priorityScore` descending.
   * **Calculates priority scores dynamically in real time.**
4. **GET** `/api/tasks/{id}`
   * Returns a single task by ID. Returns `404 Not Found` if the ID does not exist.
5. **PUT** `/api/tasks/{id}`
   * Updates an existing task's fields. Re-calculates and returns task data.
6. **DELETE** `/api/tasks/{id}`
   * Deletes a task by ID.
7. **PATCH** `/api/tasks/{id}/status`
   * Updates only the task status. Primarily used to set status to `COMPLETED` when marking tasks done.
   * Body: `{"status": "COMPLETED"}`.
