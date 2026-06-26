package com.taskmanager.config;

import com.taskmanager.dto.TaskRequestDTO;
import com.taskmanager.dto.RoutineTaskRequestDTO;
import com.taskmanager.entity.Importance;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.RoutineTaskRepository;
import com.taskmanager.service.TaskService;
import com.taskmanager.service.RoutineTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TaskRepository taskRepository;
    private final TaskService taskService;
    private final RoutineTaskRepository routineTaskRepository;
    private final RoutineTaskService routineTaskService;

    @Autowired
    public DataSeeder(TaskRepository taskRepository, TaskService taskService,
                      RoutineTaskRepository routineTaskRepository, RoutineTaskService routineTaskService) {
        this.taskRepository = taskRepository;
        this.taskService = taskService;
        this.routineTaskRepository = routineTaskRepository;
        this.routineTaskService = routineTaskService;
    }

    @Override
    public void run(String... args) throws Exception {
        seedPriorityTasks();
        seedRoutineTasks();
    }

    private void seedPriorityTasks() {
        if (taskRepository.count() == 0) {
            // Seed 5 sample tasks with varied deadlines and importance levels
            
            // Task 1: High Importance, Due in 1 day (urgency: 1 day left)
            taskService.createTask(new TaskRequestDTO(
                    "Review Pull Request #42",
                    "Conduct review of code changes for the authentication service and merge.",
                    LocalDate.now().plusDays(1),
                    Importance.HIGH,
                    null,
                    0L
            ));

            // Task 2: High Importance, Due in 5 days (urgency: 5 days left)
            taskService.createTask(new TaskRequestDTO(
                    "Database Server Maintenance",
                    "Perform database indexing optimization and clean up old diagnostic logs.",
                    LocalDate.now().plusDays(5),
                    Importance.HIGH,
                    null,
                    0L
            ));

            // Task 3: Medium Importance, Due in 2 days (urgency: 2 days left)
            taskService.createTask(new TaskRequestDTO(
                    "Prepare Project Proposal",
                    "Draft slide deck for the Q3 product vision presentation and email to team.",
                    LocalDate.now().plusDays(2),
                    Importance.MEDIUM,
                    null,
                    0L
            ));

            // Task 4: Low Importance, Due in 10 days (urgency: 10 days left)
            taskService.createTask(new TaskRequestDTO(
                    "Update Code Documentation",
                    "Revise README instructions and update API endpoint schemas in docs.",
                    LocalDate.now().plusDays(10),
                    Importance.LOW,
                    null,
                    0L
            ));

            // Task 5: Low Importance, Due in 4 days (urgency: 4 days left)
            taskService.createTask(new TaskRequestDTO(
                    "Submit Expense Reports",
                    "File travel and accommodation invoices from last week's conference.",
                    LocalDate.now().plusDays(4),
                    Importance.LOW,
                    null,
                    0L
            ));

            System.out.println("DataSeeder: Successfully seeded 5 sample tasks.");
        } else {
            System.out.println("DataSeeder: Tasks table is not empty. Skipping seeding.");
        }
    }

    private void seedRoutineTasks() {
        if (routineTaskRepository.count() == 0) {
            // Seed 6 sample routine tasks
            routineTaskService.addTask(new RoutineTaskRequestDTO("Morning Workout", LocalTime.of(6, 0), 45));
            routineTaskService.addTask(new RoutineTaskRequestDTO("Breakfast & Planning", LocalTime.of(7, 0), 30));
            routineTaskService.addTask(new RoutineTaskRequestDTO("Deep Work Session 1", LocalTime.of(9, 0), 120));
            routineTaskService.addTask(new RoutineTaskRequestDTO("Lunch Break", LocalTime.of(13, 0), 60));
            routineTaskService.addTask(new RoutineTaskRequestDTO("Deep Work Session 2", LocalTime.of(15, 0), 90));
            routineTaskService.addTask(new RoutineTaskRequestDTO("Evening Review & Reading", LocalTime.of(20, 0), 60));

            System.out.println("DataSeeder: Successfully seeded 6 sample routine tasks.");
        } else {
            System.out.println("DataSeeder: Routine tasks table is not empty. Skipping seeding.");
        }
    }
}
