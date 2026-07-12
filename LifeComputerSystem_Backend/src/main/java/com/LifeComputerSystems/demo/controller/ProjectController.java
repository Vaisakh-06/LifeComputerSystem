package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.Priority;
import com.LifeComputerSystems.demo.enums.ProjectStage;
import com.LifeComputerSystems.demo.enums.ProjectStatus;
import com.LifeComputerSystems.demo.model.*;
import com.LifeComputerSystems.demo.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Project>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(projectService.getAll()));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<Project>>> getByStatus(@PathVariable ProjectStatus status) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getByStatus(status)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Project>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Project>> create(@RequestBody Map<String, Object> body) {
        Project project = new Project();
        project.setName(body.get("name").toString());
        project.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        project.setPriority(body.containsKey("priority") ? Priority.valueOf(body.get("priority").toString()) : Priority.MEDIUM);
        project.setEstimatedCompletion(body.containsKey("estimatedCompletion") ? LocalDate.parse(body.get("estimatedCompletion").toString()) : null);
        project.setTotalCost(body.containsKey("totalCost") ? new BigDecimal(body.get("totalCost").toString()) : BigDecimal.ZERO);
        Long customerId = body.containsKey("customerId") && body.get("customerId") != null
                ? Long.valueOf(body.get("customerId").toString()) : null;
        return ResponseEntity.ok(ApiResponse.success("Project created", projectService.create(project, customerId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Project>> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Project project = new Project();
        project.setName(body.get("name").toString());
        project.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        project.setPriority(body.containsKey("priority") ? Priority.valueOf(body.get("priority").toString()) : Priority.MEDIUM);
        project.setEstimatedCompletion(body.containsKey("estimatedCompletion") ? LocalDate.parse(body.get("estimatedCompletion").toString()) : null);
        
        // We do not set totalCost here; it is auto-calculated from components
        
        return ResponseEntity.ok(ApiResponse.success("Project updated", projectService.update(id, project)));
    }

    @PatchMapping("/{id}/stage")
    public ResponseEntity<ApiResponse<Project>> updateStage(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        ProjectStage stage = ProjectStage.valueOf(body.get("stage").toString());
        int progress = Integer.parseInt(body.get("progressPercent").toString());
        return ResponseEntity.ok(ApiResponse.success("Stage updated", projectService.updateStage(id, stage, progress)));
    }

    @PostMapping("/{id}/workers")
    public ResponseEntity<ApiResponse<ProjectWorker>> assignWorker(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        String role = body.containsKey("roleInProject") ? body.get("roleInProject").toString() : null;
        return ResponseEntity.ok(ApiResponse.success("Worker assigned", projectService.assignWorker(id, userId, role)));
    }

    @DeleteMapping("/{id}/workers/{userId}")
    public ResponseEntity<ApiResponse<Void>> removeWorker(@PathVariable Long id, @PathVariable Long userId) {
        projectService.removeWorker(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Worker removed", null));
    }

    @GetMapping("/{id}/workers")
    public ResponseEntity<ApiResponse<List<ProjectWorker>>> getWorkers(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getWorkers(id)));
    }

    @GetMapping("/{id}/components")
    public ResponseEntity<ApiResponse<List<ProjectComponent>>> getComponents(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getComponents(id)));
    }

    @PostMapping("/{id}/components")
    public ResponseEntity<ApiResponse<ProjectComponent>> addComponent(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long itemId = Long.valueOf(body.get("itemId").toString());
        int qty = Integer.parseInt(body.get("quantity").toString());
        return ResponseEntity.ok(ApiResponse.success("Component added", projectService.addComponent(id, itemId, qty)));
    }

    @DeleteMapping("/{id}/components/{componentId}")
    public ResponseEntity<ApiResponse<Void>> removeComponent(@PathVariable Long id, @PathVariable Long componentId) {
        projectService.removeComponent(id, componentId);
        return ResponseEntity.ok(ApiResponse.success("Component removed", null));
    }
}
