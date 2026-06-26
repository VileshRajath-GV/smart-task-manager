package com.taskmanager.service;

import com.taskmanager.dto.DailyStatsDTO;
import com.taskmanager.dto.RoutineTaskRequestDTO;
import com.taskmanager.dto.RoutineTaskResponseDTO;
import com.taskmanager.entity.DailyLog;
import com.taskmanager.entity.RoutineTask;
import com.taskmanager.exception.DailyLogNotFoundException;
import com.taskmanager.exception.DuplicateLogException;
import com.taskmanager.exception.RoutineTaskNotFoundException;
import com.taskmanager.repository.DailyLogRepository;
import com.taskmanager.repository.RoutineTaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RoutineTaskService {

    private final RoutineTaskRepository routineTaskRepository;
    private final DailyLogRepository dailyLogRepository;

    @Autowired
    public RoutineTaskService(RoutineTaskRepository routineTaskRepository, DailyLogRepository dailyLogRepository) {
        this.routineTaskRepository = routineTaskRepository;
        this.dailyLogRepository = dailyLogRepository;
    }

    @Transactional
    public RoutineTaskResponseDTO addTask(RoutineTaskRequestDTO dto) {
        RoutineTask task = new RoutineTask();
        task.setTitle(dto.getTitle());
        task.setStartTime(dto.getStartTime());
        task.setExpectedDuration(dto.getExpectedDuration());
        task.setDeleted(false);

        RoutineTask savedTask = routineTaskRepository.save(task);

        // Immediately create a DailyLog entry for today
        LocalDate today = LocalDate.now();
        DailyLog log = new DailyLog();
        log.setRoutineTask(savedTask);
        log.setLogDate(today);
        log.setCompleted(false);
        log.setCarriedOver(false);
        dailyLogRepository.save(log);

        return mapToResponseDTO(savedTask, log);
    }

    public List<RoutineTask> getAllActiveTasks() {
        return routineTaskRepository.findAllByIsDeletedFalse();
    }

    @Transactional
    public void deleteTask(Long id) {
        RoutineTask task = routineTaskRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RoutineTaskNotFoundException("Routine task not found with ID: " + id));
        task.setDeleted(true);
        routineTaskRepository.save(task);
    }

    public List<RoutineTaskResponseDTO> getTodayTasks() {
        LocalDate today = LocalDate.now();
        List<DailyLog> logs = dailyLogRepository.findByLogDate(today);

        return logs.stream()
                .filter(log -> !log.getRoutineTask().isDeleted())
                .sorted(Comparator.comparing(log -> log.getRoutineTask().getStartTime()))
                .map(log -> mapToResponseDTO(log.getRoutineTask(), log))
                .collect(Collectors.toList());
    }

    @Transactional
    public DailyStatsDTO markComplete(Long routineTaskId) {
        LocalDate today = LocalDate.now();
        DailyLog log = dailyLogRepository.findByRoutineTaskIdAndLogDate(routineTaskId, today)
                .orElseThrow(() -> new DailyLogNotFoundException("Today's log not found for routine task ID: " + routineTaskId));

        log.setCompleted(true);
        log.setCompletedAt(LocalDateTime.now());
        dailyLogRepository.save(log);

        return getTodayStats();
    }

    public List<RoutineTaskResponseDTO> getYesterdayIncomplete() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        List<DailyLog> logs = dailyLogRepository.findByLogDateAndCompletedFalse(yesterday);

        return logs.stream()
                .filter(log -> !log.getRoutineTask().isDeleted())
                .map(log -> mapToResponseDTO(log.getRoutineTask(), log))
                .collect(Collectors.toList());
    }

    @Transactional
    public DailyLog carryOverTask(Long routineTaskId) {
        RoutineTask task = routineTaskRepository.findByIdAndIsDeletedFalse(routineTaskId)
                .orElseThrow(() -> new RoutineTaskNotFoundException("Routine task not found with ID: " + routineTaskId));

        LocalDate today = LocalDate.now();
        Optional<DailyLog> existingLogOpt = dailyLogRepository.findByRoutineTaskIdAndLogDate(routineTaskId, today);

        if (existingLogOpt.isPresent()) {
            DailyLog existingLog = existingLogOpt.get();
            if (existingLog.isCarriedOver()) {
                return existingLog; // Idempotent
            } else {
                throw new DuplicateLogException("Task '" + task.getTitle() + "' is already in today's routine list.");
            }
        }

        DailyLog carryOverLog = new DailyLog();
        carryOverLog.setRoutineTask(task);
        carryOverLog.setLogDate(today);
        carryOverLog.setCompleted(false);
        carryOverLog.setCarriedOver(true);

        return dailyLogRepository.save(carryOverLog);
    }

    @Transactional
    public List<RoutineTaskResponseDTO> carryOverAll() {
        List<RoutineTaskResponseDTO> yesterdayIncomplete = getYesterdayIncomplete();
        for (RoutineTaskResponseDTO dto : yesterdayIncomplete) {
            try {
                carryOverTask(dto.getId());
            } catch (DuplicateLogException e) {
                // Log and ignore to allow other tasks to carry over
            }
        }
        return getTodayTasks();
    }

    public DailyStatsDTO getTodayStats() {
        LocalDate today = LocalDate.now();
        List<DailyLog> logs = dailyLogRepository.findByLogDate(today).stream()
                .filter(log -> !log.getRoutineTask().isDeleted())
                .collect(Collectors.toList());

        int totalPlannedMinutes = 0;
        int completedMinutes = 0;
        int totalTasksToday = logs.size();
        int completedTasksToday = 0;

        for (DailyLog log : logs) {
            int duration = log.getRoutineTask().getExpectedDuration();
            totalPlannedMinutes += duration;
            if (log.isCompleted()) {
                completedMinutes += duration;
                completedTasksToday++;
            }
        }

        int remainingMinutes = totalPlannedMinutes - completedMinutes;
        int freeMinsInDay = Math.max(0, (16 * 60) - totalPlannedMinutes);
        int sleepMinutes = 480;

        double completionPercentage = 0.0;
        if (16 * 60 > 0) {
            completionPercentage = ((double) completedMinutes / (16 * 60)) * 100.0;
        }

        DailyStatsDTO stats = new DailyStatsDTO();
        stats.setTotalPlannedMinutes(totalPlannedMinutes);
        stats.setCompletedMinutes(completedMinutes);
        stats.setRemainingMinutes(remainingMinutes);
        stats.setFreeMinsInDay(freeMinsInDay);
        stats.setSleepMinutes(sleepMinutes);
        stats.setCompletionPercentage(completionPercentage);
        stats.setTotalTasksToday(totalTasksToday);
        stats.setCompletedTasksToday(completedTasksToday);

        return stats;
    }

    public RoutineTaskResponseDTO mapToResponseDTO(RoutineTask task, DailyLog log) {
        RoutineTaskResponseDTO dto = new RoutineTaskResponseDTO();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setStartTime(task.getStartTime());
        dto.setExpectedDuration(task.getExpectedDuration());
        dto.setExpectedDurationFormatted(formatDuration(task.getExpectedDuration()));
        dto.setCompletedToday(log.isCompleted());
        dto.setCarriedOver(log.isCarriedOver());
        dto.setCompletedAt(log.getCompletedAt());
        dto.setCreatedAt(task.getCreatedAt());
        return dto;
    }

    private String formatDuration(int minutes) {
        if (minutes < 60) {
            return minutes + "mins";
        } else {
            int hrs = minutes / 60;
            int mins = minutes % 60;
            if (mins == 0) {
                return hrs + "hr";
            } else {
                return hrs + "hr " + mins + "mins";
            }
        }
    }
}
