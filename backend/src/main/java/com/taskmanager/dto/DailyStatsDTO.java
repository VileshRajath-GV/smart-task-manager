package com.taskmanager.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyStatsDTO {
    private int totalPlannedMinutes;
    private int completedMinutes;
    private int remainingMinutes;
    private int freeMinsInDay;
    private int sleepMinutes = 480; // Default 8 hours
    private double completionPercentage;
    private int totalTasksToday;
    private int completedTasksToday;
}
