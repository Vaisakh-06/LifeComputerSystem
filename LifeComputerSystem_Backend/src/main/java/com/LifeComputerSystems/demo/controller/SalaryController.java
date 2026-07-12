package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.model.SalaryRecord;
import com.LifeComputerSystems.demo.service.SalaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/salary")
@RequiredArgsConstructor
public class SalaryController {

    private final SalaryService salaryService;

    @GetMapping("/month")
    public ResponseEntity<ApiResponse<List<SalaryRecord>>> getByMonth(@RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(ApiResponse.success(salaryService.getByMonthYear(month, year)));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<SalaryRecord>>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(salaryService.getByUser(userId)));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('ADMIN','ACCOUNTANT')")
    public ResponseEntity<ApiResponse<SalaryRecord>> generate(@RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        int month = Integer.parseInt(body.get("month").toString());
        int year = Integer.parseInt(body.get("year").toString());
        return ResponseEntity.ok(ApiResponse.success("Salary generated", salaryService.generateSalary(userId, month, year)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ACCOUNTANT')")
    public ResponseEntity<ApiResponse<SalaryRecord>> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        BigDecimal deductions = body.containsKey("deductions") ? new BigDecimal(body.get("deductions").toString()) : null;
        BigDecimal bonus = body.containsKey("bonus") ? new BigDecimal(body.get("bonus").toString()) : null;
        return ResponseEntity.ok(ApiResponse.success("Salary updated", salaryService.updateSalary(id, deductions, bonus)));
    }

    @PatchMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN','ACCOUNTANT')")
    public ResponseEntity<ApiResponse<SalaryRecord>> markPaid(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Salary marked as paid", salaryService.markPaid(id)));
    }
}
