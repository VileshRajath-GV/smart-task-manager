package com.taskmanager.repository;

import com.taskmanager.entity.RoutineTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoutineTaskRepository extends JpaRepository<RoutineTask, Long> {
    List<RoutineTask> findAllByIsDeletedFalse();
    Optional<RoutineTask> findByIdAndIsDeletedFalse(Long id);
}
