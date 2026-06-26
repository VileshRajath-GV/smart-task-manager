package com.taskmanager.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoutineTaskResponseDTO {
    private Long id;
    private String title;
    
    @JsonFormat(pattern = "HH:mm")
    private LocalTime startTime;
    
    private int expectedDuration;
    private String expectedDurationFormatted;
    private boolean completedToday;
    private boolean carriedOver;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime completedAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
}
