package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.AttendanceStatus;
import com.LifeComputerSystems.demo.model.Attendance;
import com.LifeComputerSystems.demo.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping("/date/{date}")
    public ResponseEntity<ApiResponse<List<Attendance>>> getByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getByDate(date)));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Attendance>>> getByUserDateRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getByUserAndDateRange(userId, start, end)));
    }

    @GetMapping("/user/{userId}/monthly")
    public ResponseEntity<ApiResponse<List<Attendance>>> getMonthly(
            @PathVariable Long userId, @RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getByUserMonthYear(userId, month, year)));
    }

    @PostMapping("/check-in/{userId}")
    public ResponseEntity<ApiResponse<Attendance>> checkIn(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Checked in", attendanceService.checkIn(userId)));
    }

    @PostMapping("/check-out/{userId}")
    public ResponseEntity<ApiResponse<Attendance>> checkOut(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Checked out", attendanceService.checkOut(userId)));
    }

    @PostMapping("/mark")
    public ResponseEntity<ApiResponse<Attendance>> markAttendance(@RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        LocalDate date = LocalDate.parse(body.get("date").toString());
        AttendanceStatus status = AttendanceStatus.valueOf(body.get("status").toString());
        BigDecimal overtime = body.containsKey("overtimeHours") ? new BigDecimal(body.get("overtimeHours").toString()) : null;
        String notes = body.containsKey("notes") ? body.get("notes").toString() : null;

        return ResponseEntity.ok(ApiResponse.success(attendanceService.markAttendance(userId, date, status, overtime, notes)));
    }
}
