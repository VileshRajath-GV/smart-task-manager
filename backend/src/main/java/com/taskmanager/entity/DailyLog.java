package com.taskmanager.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "daily_logs",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"routine_task_id", "log_date"})
    },
    indexes = {
        @Index(name = "idx_routine_task_log_date", columnList = "routine_task_id, log_date")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "routine_task_id", nullable = false)
    private RoutineTask routineTask;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(nullable = false)
    private boolean completed = false;

    @Column(name = "carried_over", nullable = false)
    private boolean carriedOver = false;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;
}
