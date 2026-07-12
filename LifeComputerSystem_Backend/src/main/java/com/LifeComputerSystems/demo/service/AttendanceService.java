package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.AttendanceStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.Attendance;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.AttendanceRepository;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final UserRepository userRepository;

    public List<Attendance> getByDate(LocalDate date) {
        return attendanceRepository.findByDateOrderByUserFullNameAsc(date);
    }

    public List<Attendance> getByUserAndDateRange(Long userId, LocalDate start, LocalDate end) {
        return attendanceRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, start, end);
    }

    public List<Attendance> getByUserMonthYear(Long userId, int month, int year) {
        return attendanceRepository.findByUserIdAndMonthAndYear(userId, month, year);
    }

    @Transactional
    public Attendance checkIn(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        LocalDate today = LocalDate.now();
        var existing = attendanceRepository.findByUserIdAndDate(userId, today);
        if (existing.isPresent()) {
            throw new RuntimeException("Already checked in today");
        }

        Attendance attendance = Attendance.builder()
                .user(user)
                .date(today)
                .checkIn(LocalDateTime.now())
                .status(AttendanceStatus.PRESENT)
                .build();
        return attendanceRepository.save(attendance);
    }

    @Transactional
    public Attendance checkOut(Long userId) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByUserIdAndDate(userId, today)
                .orElseThrow(() -> new RuntimeException("No check-in found for today"));

        if (attendance.getCheckOut() != null) {
            throw new RuntimeException("Already checked out today");
        }

        attendance.setCheckOut(LocalDateTime.now());
        return attendanceRepository.save(attendance);
    }

    @Transactional
    public Attendance markAttendance(Long userId, LocalDate date, AttendanceStatus status, BigDecimal overtimeHours, String notes) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Attendance attendance = attendanceRepository.findByUserIdAndDate(userId, date)
                .orElse(Attendance.builder().user(user).date(date).build());

        attendance.setStatus(status);
        if (overtimeHours != null) attendance.setOvertimeHours(overtimeHours);
        if (notes != null) attendance.setNotes(notes);

        return attendanceRepository.save(attendance);
    }

    public long countPresentDays(Long userId, int month, int year) {
        return attendanceRepository.countPresentDays(userId, month, year);
    }

    public BigDecimal sumOvertimeHours(Long userId, int month, int year) {
        return attendanceRepository.sumOvertimeHours(userId, month, year);
    }
}
