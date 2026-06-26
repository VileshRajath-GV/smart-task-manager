package com.taskmanager.repository;

import com.taskmanager.entity.DailyLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DailyLogRepository extends JpaRepository<DailyLog, Long> {
    List<DailyLog> findByLogDate(LocalDate date);
    Optional<DailyLog> findByRoutineTaskIdAndLogDate(Long taskId, LocalDate date);
    List<DailyLog> findByLogDateAndCompletedFalse(LocalDate date);
    List<DailyLog> findByLogDateAndCompletedTrue(LocalDate date);
    boolean existsByRoutineTaskIdAndLogDate(Long taskId, LocalDate date);
    long countByLogDateAndCompletedTrue(LocalDate date);
}
