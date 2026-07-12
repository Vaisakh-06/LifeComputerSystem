package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.Priority;
import com.LifeComputerSystems.demo.enums.TaskStatus;
import com.LifeComputerSystems.demo.model.Task;
import com.LifeComputerSystems.demo.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Task>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(taskService.getAll()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Task>>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getByUser(userId)));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<Task>>> getByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getByProject(projectId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Task>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Task>> create(@RequestBody Map<String, Object> body) {
        Task task = new Task();
        task.setTitle(body.get("title").toString());
        task.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        task.setPriority(body.containsKey("priority") ? Priority.valueOf(body.get("priority").toString()) : Priority.MEDIUM);
        task.setDueDate(body.containsKey("dueDate") ? LocalDate.parse(body.get("dueDate").toString()) : null);
        Long assignedTo = body.containsKey("assignedTo") ? Long.valueOf(body.get("assignedTo").toString()) : null;
        Long assignedBy = body.containsKey("assignedBy") ? Long.valueOf(body.get("assignedBy").toString()) : null;
        Long projectId = body.containsKey("projectId") ? Long.valueOf(body.get("projectId").toString()) : null;
        return ResponseEntity.ok(ApiResponse.success("Task created", taskService.create(task, assignedTo, assignedBy, projectId)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Task>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        TaskStatus status = TaskStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(ApiResponse.success("Status updated", taskService.updateStatus(id, status)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Task>> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Task task = new Task();
        task.setTitle(body.get("title").toString());
        task.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        task.setPriority(body.containsKey("priority") ? Priority.valueOf(body.get("priority").toString()) : Priority.MEDIUM);
        task.setDueDate(body.containsKey("dueDate") ? LocalDate.parse(body.get("dueDate").toString()) : null);
        return ResponseEntity.ok(ApiResponse.success("Task updated", taskService.update(id, task)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        taskService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Task deleted", null));
    }
}
