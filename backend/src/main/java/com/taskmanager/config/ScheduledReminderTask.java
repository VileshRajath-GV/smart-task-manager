package com.taskmanager.config;

import com.taskmanager.entity.Task;
import com.taskmanager.entity.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.service.EmailNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class ScheduledReminderTask {

    private final TaskRepository taskRepository;
    private final EmailNotificationService emailService;

    @Value("${notification.email.to:user@example.com}")
    private String recipientEmail;

    @Autowired
    public ScheduledReminderTask(TaskRepository taskRepository, EmailNotificationService emailService) {
        this.taskRepository = taskRepository;
        this.emailService = emailService;
    }

    // Run on startup to demonstrate functionality immediately in the console logs
    @EventListener(ApplicationReadyEvent.class)
    public void runStartupReminderCheck() {
        System.out.println("ScheduledReminderTask: Running startup reminder check...");
        checkAndSendReminders();
    }

    // Run daily at 9:00 AM (local time)
    @Scheduled(cron = "0 0 9 * * ?")
    public void runDailyReminderCheck() {
        System.out.println("ScheduledReminderTask: Running scheduled daily reminder check...");
        checkAndSendReminders();
    }

    private void checkAndSendReminders() {
        List<Task> pendingTasks = taskRepository.findByStatusNot(TaskStatus.COMPLETED);
        if (pendingTasks.isEmpty()) {
            return;
        }

        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        List<Task> overdueTasks = pendingTasks.stream()
                .filter(t -> t.getDeadline().isBefore(today))
                .collect(Collectors.toList());

        List<Task> dueTodayTasks = pendingTasks.stream()
                .filter(t -> t.getDeadline().isEqual(today))
                .collect(Collectors.toList());

        List<Task> dueTomorrowTasks = pendingTasks.stream()
                .filter(t -> t.getDeadline().isEqual(tomorrow))
                .collect(Collectors.toList());

        if (overdueTasks.isEmpty() && dueTodayTasks.isEmpty() && dueTomorrowTasks.isEmpty()) {
            return;
        }

        // Build email body
        StringBuilder body = new StringBuilder();
        body.append("Hello Task Manager User,\n\n");
        body.append("Here is your status report of pending and approaching tasks:\n\n");

        if (!overdueTasks.isEmpty()) {
            body.append("⚠️ OVERDUE TASKS:\n");
            for (Task t : overdueTasks) {
                body.append(String.format(" - %s (Due: %s | Priority Score: %.2f)\n", 
                        t.getTitle(), t.getDeadline(), t.getPriorityScore()));
            }
            body.append("\n");
        }

        if (!dueTodayTasks.isEmpty()) {
            body.append("📅 DUE TODAY:\n");
            for (Task t : dueTodayTasks) {
                body.append(String.format(" - %s (Priority Score: %.2f)\n", 
                        t.getTitle(), t.getPriorityScore()));
            }
            body.append("\n");
        }

        if (!dueTomorrowTasks.isEmpty()) {
            body.append("⏳ DUE TOMORROW:\n");
            for (Task t : dueTomorrowTasks) {
                body.append(String.format(" - %s (Priority Score: %.2f)\n", 
                        t.getTitle(), t.getPriorityScore()));
            }
            body.append("\n");
        }

        body.append("Please log in to http://localhost:3000 to manage and complete these tasks.\n\n");
        body.append("Best regards,\nSmart Task Manager Alert System");

        String subject = String.format("Smart Task Reminder: %d Overdue / Approaching Tasks", 
                overdueTasks.size() + dueTodayTasks.size() + dueTomorrowTasks.size());

        emailService.sendEmail(recipientEmail, subject, body.toString());
    }
}
