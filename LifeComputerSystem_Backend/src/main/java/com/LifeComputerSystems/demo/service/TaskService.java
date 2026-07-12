package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.TaskStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.Project;
import com.LifeComputerSystems.demo.model.Task;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.ProjectRepository;
import com.LifeComputerSystems.demo.repository.TaskRepository;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    public List<Task> getAll() { return taskRepository.findAllByOrderByCreatedAtDesc(); }

    public List<Task> getByUser(Long userId) { return taskRepository.findByAssignedToIdOrderByCreatedAtDesc(userId); }

    public List<Task> getByProject(Long projectId) { return taskRepository.findByProjectIdOrderByCreatedAtDesc(projectId); }

    public List<Task> getByStatus(TaskStatus status) { return taskRepository.findByStatusOrderByCreatedAtDesc(status); }

    public Task getById(Long id) {
        return taskRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    @Transactional
    public Task create(Task task, Long assignedToId, Long assignedById, Long projectId) {
        if (assignedToId != null) {
            User assignee = userRepository.findById(assignedToId).orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            task.setAssignedTo(assignee);
        }
        if (assignedById != null) {
            User assigner = userRepository.findById(assignedById).orElseThrow(() -> new ResourceNotFoundException("Assigner not found"));
            task.setAssignedBy(assigner);
        }
        if (projectId != null) {
            Project project = projectRepository.findById(projectId).orElseThrow(() -> new ResourceNotFoundException("Project not found"));
            task.setProject(project);
        }
        task.setStatus(TaskStatus.TODO);
        return taskRepository.save(task);
    }

    @Transactional
    public Task updateStatus(Long id, TaskStatus status) {
        Task task = getById(id);
        task.setStatus(status);
        if (status == TaskStatus.DONE) task.setCompletedAt(LocalDateTime.now());
        return taskRepository.save(task);
    }

    @Transactional
    public Task update(Long id, Task updated) {
        Task task = getById(id);
        task.setTitle(updated.getTitle());
        task.setDescription(updated.getDescription());
        task.setPriority(updated.getPriority());
        task.setDueDate(updated.getDueDate());
        return taskRepository.save(task);
    }

    @Transactional
    public void delete(Long id) { taskRepository.deleteById(id); }

    public long countByStatus(TaskStatus status) { return taskRepository.countByStatus(status); }
}
