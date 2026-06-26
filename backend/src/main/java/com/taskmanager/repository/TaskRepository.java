package com.taskmanager.repository;

import com.taskmanager.entity.Task;
import com.taskmanager.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByStatusNot(TaskStatus status);

    long countByDeadlineAndStatusNot(LocalDate deadline, TaskStatus status);

    long countByDeadlineAndStatusNotAndIdNot(LocalDate deadline, TaskStatus status, Long id);
}
