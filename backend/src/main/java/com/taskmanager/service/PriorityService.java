package com.taskmanager.service;

import com.taskmanager.entity.Importance;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class PriorityService {

    public double calculatePriorityScore(LocalDate deadline, Importance importance, long otherNonCompletedCount) {
        if (deadline == null || importance == null) {
            return 0.0;
        }

        // Step 1: Calculate urgencyScore based on days left until deadline
        long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), deadline);
        double urgencyScore;
        if (daysLeft <= 0) {
            urgencyScore = 100.0;
        } else if (daysLeft == 1) {
            urgencyScore = 90.0;
        } else if (daysLeft <= 3) {
            urgencyScore = 70.0;
        } else if (daysLeft <= 7) {
            urgencyScore = 40.0;
        } else {
            urgencyScore = 10.0;
        }

        // Step 2: Calculate importanceScore based on the importance enum
        double importanceScore;
        switch (importance) {
            case HIGH:
                importanceScore = 50.0;
                break;
            case MEDIUM:
                importanceScore = 30.0;
                break;
            case LOW:
            default:
                importanceScore = 10.0;
                break;
        }

        // Step 3: Calculate workloadScore based on how many other non-completed tasks share the same deadline date
        double workloadScore;
        if (otherNonCompletedCount >= 4) {
            workloadScore = 30.0;
        } else if (otherNonCompletedCount >= 2) {
            workloadScore = 15.0;
        } else {
            workloadScore = 0.0;
        }

        // Step 4: Final formula
        return (0.5 * urgencyScore) + (0.35 * importanceScore) + (0.15 * workloadScore);
    }
}
