package com.taskmanager.dto;

import com.taskmanager.entity.Importance;
import com.taskmanager.entity.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponseDTO {
    private Long id;
    private String title;
    private String description;
    private LocalDate deadline;
    private Importance importance;
    private TaskStatus status;
    private Double priorityScore;
    private Long timeSpent;
    private LocalDateTime createdAt;
}
