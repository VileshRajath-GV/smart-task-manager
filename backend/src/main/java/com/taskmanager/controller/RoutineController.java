package com.taskmanager.controller;

import com.taskmanager.dto.DailyStatsDTO;
import com.taskmanager.dto.RoutineTaskRequestDTO;
import com.taskmanager.dto.RoutineTaskResponseDTO;
import com.taskmanager.entity.DailyLog;
import com.taskmanager.service.RoutineTaskService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/routine")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class RoutineController {

    private final RoutineTaskService routineTaskService;

    @Autowired
    public RoutineController(RoutineTaskService routineTaskService) {
        this.routineTaskService = routineTaskService;
    }

    @PostMapping("/tasks")
    public ResponseEntity<RoutineTaskResponseDTO> addTask(@Valid @RequestBody RoutineTaskRequestDTO dto) {
        RoutineTaskResponseDTO response = routineTaskService.addTask(dto);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/today")
    public ResponseEntity<Map<String, Object>> getTodayRoutine() {
        List<RoutineTaskResponseDTO> todayTasks = routineTaskService.getTodayTasks();
        
        List<RoutineTaskResponseDTO> incomplete = todayTasks.stream()
                .filter(t -> !t.isCompletedToday())
                .collect(Collectors.toList());
                
        List<RoutineTaskResponseDTO> completed = todayTasks.stream()
                .filter(t -> t.isCompletedToday())
                .collect(Collectors.toList());
                
        DailyStatsDTO stats = routineTaskService.getTodayStats();

        Map<String, Object> response = new HashMap<>();
        response.put("incomplete", incomplete);
        response.put("completed", completed);
        response.put("stats", stats);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<DailyStatsDTO> markComplete(@PathVariable Long id) {
        DailyStatsDTO stats = routineTaskService.markComplete(id);
        return ResponseEntity.ok(stats);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        routineTaskService.deleteTask(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @GetMapping("/yesterday/incomplete")
    public ResponseEntity<List<RoutineTaskResponseDTO>> getYesterdayIncomplete() {
        List<RoutineTaskResponseDTO> incomplete = routineTaskService.getYesterdayIncomplete();
        return ResponseEntity.ok(incomplete);
    }

    @PostMapping("/carryover/{id}")
    public ResponseEntity<RoutineTaskResponseDTO> carryOverTask(@PathVariable Long id) {
        DailyLog log = routineTaskService.carryOverTask(id);
        RoutineTaskResponseDTO response = routineTaskService.mapToResponseDTO(log.getRoutineTask(), log);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/carryover/all")
    public ResponseEntity<List<RoutineTaskResponseDTO>> carryOverAll() {
        List<RoutineTaskResponseDTO> todayTasks = routineTaskService.carryOverAll();
        return ResponseEntity.ok(todayTasks);
    }

    @GetMapping("/stats/today")
    public ResponseEntity<DailyStatsDTO> getTodayStats() {
        DailyStatsDTO stats = routineTaskService.getTodayStats();
        return ResponseEntity.ok(stats);
    }
}
