package com.taskmanager.service;

import com.taskmanager.dto.TaskRequestDTO;
import com.taskmanager.dto.TaskResponseDTO;
import com.taskmanager.entity.Task;
import com.taskmanager.entity.TaskStatus;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final PriorityService priorityService;

    @Autowired
    public TaskService(TaskRepository taskRepository, PriorityService priorityService) {
        this.taskRepository = taskRepository;
        this.priorityService = priorityService;
    }

    public TaskResponseDTO createTask(TaskRequestDTO request) {
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDeadline(request.getDeadline());
        task.setImportance(request.getImportance());
        task.setStatus(request.getStatus() != null ? request.getStatus() : TaskStatus.PENDING);
        task.setTimeSpent(request.getTimeSpent() != null ? request.getTimeSpent() : 0L);

        // Calculate workload: count of other non-completed tasks sharing the deadline
        long otherNonCompletedCount = taskRepository.countByDeadlineAndStatusNot(task.getDeadline(), TaskStatus.COMPLETED);
        double score = priorityService.calculatePriorityScore(task.getDeadline(), task.getImportance(), otherNonCompletedCount);
        task.setPriorityScore(score);

        Task savedTask = taskRepository.save(task);
        return mapToResponseDTO(savedTask);
    }

    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getPrioritizedTasks() {
        // Fetch all non-completed tasks
        List<Task> nonCompletedTasks = taskRepository.findByStatusNot(TaskStatus.COMPLETED);

        // Recalculate priorityScore dynamically in-memory based on current workload
        for (Task task : nonCompletedTasks) {
            long count = nonCompletedTasks.stream()
                    .filter(t -> !t.getId().equals(task.getId()) && t.getDeadline().equals(task.getDeadline()))
                    .count();
            double score = priorityService.calculatePriorityScore(task.getDeadline(), task.getImportance(), count);
            task.setPriorityScore(score);
        }

        // Sort by priorityScore descending
        nonCompletedTasks.sort((t1, t2) -> Double.compare(t2.getPriorityScore(), t1.getPriorityScore()));

        return nonCompletedTasks.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskResponseDTO getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        return mapToResponseDTO(task);
    }

    public TaskResponseDTO updateTask(Long id, TaskRequestDTO request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDeadline(request.getDeadline());
        task.setImportance(request.getImportance());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        if (request.getTimeSpent() != null) {
            task.setTimeSpent(request.getTimeSpent());
        }

        // Calculate workload excluding current task
        long otherNonCompletedCount = taskRepository.countByDeadlineAndStatusNotAndIdNot(
                task.getDeadline(), TaskStatus.COMPLETED, id);
        double score = priorityService.calculatePriorityScore(task.getDeadline(), task.getImportance(), otherNonCompletedCount);
        task.setPriorityScore(score);

        Task updatedTask = taskRepository.save(task);
        return mapToResponseDTO(updatedTask);
    }

    public void deleteTask(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        taskRepository.delete(task);
    }

    public TaskResponseDTO updateTaskStatus(Long id, TaskStatus status) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        task.setStatus(status);

        // Recalculate priorityScore for this task
        long otherNonCompletedCount = taskRepository.countByDeadlineAndStatusNotAndIdNot(
                task.getDeadline(), TaskStatus.COMPLETED, id);
        double score = priorityService.calculatePriorityScore(task.getDeadline(), task.getImportance(), otherNonCompletedCount);
        task.setPriorityScore(score);

        Task updatedTask = taskRepository.save(task);
        return mapToResponseDTO(updatedTask);
    }

    public TaskResponseDTO updateTimeSpent(Long id, Long seconds) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        task.setTimeSpent(seconds);
        Task updatedTask = taskRepository.save(task);
        return mapToResponseDTO(updatedTask);
    }

    private TaskResponseDTO mapToResponseDTO(Task task) {
        TaskResponseDTO dto = new TaskResponseDTO();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setDeadline(task.getDeadline());
        dto.setImportance(task.getImportance());
        dto.setStatus(task.getStatus());
        dto.setPriorityScore(task.getPriorityScore());
        dto.setTimeSpent(task.getTimeSpent());
        dto.setCreatedAt(task.getCreatedAt());
        return dto;
    }
}
