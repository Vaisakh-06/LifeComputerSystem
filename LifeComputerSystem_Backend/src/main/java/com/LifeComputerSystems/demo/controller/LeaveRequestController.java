package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.LeaveStatus;
import com.LifeComputerSystems.demo.enums.LeaveType;
import com.LifeComputerSystems.demo.model.LeaveRequest;
import com.LifeComputerSystems.demo.service.LeaveRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave-requests")
@RequiredArgsConstructor
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(leaveRequestService.getAll()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(leaveRequestService.getByUser(userId)));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> getPending() {
        return ResponseEntity.ok(ApiResponse.success(leaveRequestService.getByStatus(LeaveStatus.PENDING)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<LeaveRequest>> create(@RequestBody Map<String, Object> body) {
        LeaveRequest lr = new LeaveRequest();
        lr.setLeaveType(LeaveType.valueOf(body.get("leaveType").toString()));
        lr.setStartDate(LocalDate.parse(body.get("startDate").toString()));
        lr.setEndDate(LocalDate.parse(body.get("endDate").toString()));
        lr.setReason(body.containsKey("reason") ? body.get("reason").toString() : null);
        Long userId = Long.valueOf(body.get("userId").toString());
        return ResponseEntity.ok(ApiResponse.success("Leave request submitted", leaveRequestService.create(lr, userId)));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<LeaveRequest>> approve(@PathVariable Long id, @RequestParam Long approvedBy) {
        return ResponseEntity.ok(ApiResponse.success("Leave approved", leaveRequestService.approve(id, approvedBy)));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<LeaveRequest>> reject(@PathVariable Long id, @RequestParam Long approvedBy) {
        return ResponseEntity.ok(ApiResponse.success("Leave rejected", leaveRequestService.reject(id, approvedBy)));
    }
}
