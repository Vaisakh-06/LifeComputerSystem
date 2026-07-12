package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.enums.TaskStatus;
import com.LifeComputerSystems.demo.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByAssignedToIdOrderByCreatedAtDesc(Long userId);
    List<Task> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    List<Task> findByStatusOrderByCreatedAtDesc(TaskStatus status);
    List<Task> findAllByOrderByCreatedAtDesc();
    long countByStatus(TaskStatus status);
    long countByAssignedToIdAndStatus(Long userId, TaskStatus status);
}
