package com.taskmanager.service;

import com.taskmanager.entity.DailyLog;
import com.taskmanager.entity.RoutineTask;
import com.taskmanager.repository.DailyLogRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
public class DailyResetService {

    private final RoutineTaskService routineTaskService;
    private final DailyLogRepository dailyLogRepository;

    @Autowired
    public DailyResetService(RoutineTaskService routineTaskService, DailyLogRepository dailyLogRepository) {
        this.routineTaskService = routineTaskService;
        this.dailyLogRepository = dailyLogRepository;
    }

    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void resetDaily() {
        log.info("Starting daily reset scheduler for tomorrow's logs.");
        List<RoutineTask> activeTasks = routineTaskService.getAllActiveTasks();
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        int createdCount = 0;

        for (RoutineTask task : activeTasks) {
            boolean exists = dailyLogRepository.existsByRoutineTaskIdAndLogDate(task.getId(), tomorrow);
            if (!exists) {
                DailyLog logEntry = new DailyLog();
                logEntry.setRoutineTask(task);
                logEntry.setLogDate(tomorrow);
                logEntry.setCompleted(false);
                logEntry.setCarriedOver(false);
                dailyLogRepository.save(logEntry);
                createdCount++;
            }
        }

        log.info("Daily reset complete. Created {} daily logs for tomorrow ({})", createdCount, tomorrow);
    }
}
