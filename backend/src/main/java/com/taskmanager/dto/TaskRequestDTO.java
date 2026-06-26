package com.taskmanager.dto;

import com.taskmanager.entity.Importance;
import com.taskmanager.entity.TaskStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskRequestDTO {

    @NotBlank(message = "Title is required and cannot be blank")
    private String title;

    private String description;

    @NotNull(message = "Deadline is required")
    @Future(message = "Deadline must be in the future")
    private LocalDate deadline;

    @NotNull(message = "Importance is required (LOW, MEDIUM, HIGH)")
    private Importance importance;

    private TaskStatus status;

    private Long timeSpent;
}
