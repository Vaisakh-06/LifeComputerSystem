package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.SalaryStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.SalaryRecord;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.AttendanceRepository;
import com.LifeComputerSystems.demo.repository.SalaryRecordRepository;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SalaryService {

    private final SalaryRecordRepository salaryRecordRepository;
    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;

    public List<SalaryRecord> getByMonthYear(int month, int year) {
        return salaryRecordRepository.findByMonthAndYearOrderByUserFullNameAsc(month, year);
    }

    public List<SalaryRecord> getByUser(Long userId) {
        return salaryRecordRepository.findByUserIdOrderByYearDescMonthDesc(userId);
    }

    @Transactional
    public SalaryRecord generateSalary(Long userId, int month, int year) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        var existing = salaryRecordRepository.findByUserIdAndMonthAndYear(userId, month, year);
        if (existing.isPresent()) {
            throw new RuntimeException("Salary record already exists for this month");
        }

        BigDecimal base = user.getBaseSalary() != null ? user.getBaseSalary() : BigDecimal.ZERO;
        BigDecimal overtimeRate = user.getOvertimeRate() != null ? user.getOvertimeRate() : BigDecimal.ZERO;
        BigDecimal otHours = attendanceRepository.sumOvertimeHours(userId, month, year);
        BigDecimal overtimeAmount = overtimeRate.multiply(otHours);
        BigDecimal netAmount = base.add(overtimeAmount);

        SalaryRecord record = SalaryRecord.builder()
                .user(user)
                .month(month)
                .year(year)
                .baseAmount(base)
                .overtimeAmount(overtimeAmount)
                .deductions(BigDecimal.ZERO)
                .bonus(BigDecimal.ZERO)
                .netAmount(netAmount)
                .status(SalaryStatus.PENDING)
                .build();

        return salaryRecordRepository.save(record);
    }

    @Transactional
    public SalaryRecord updateSalary(Long id, BigDecimal deductions, BigDecimal bonus) {
        SalaryRecord record = salaryRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary record not found"));

        if (deductions != null) record.setDeductions(deductions);
        if (bonus != null) record.setBonus(bonus);

        BigDecimal net = record.getBaseAmount()
                .add(record.getOvertimeAmount())
                .add(record.getBonus())
                .subtract(record.getDeductions());
        record.setNetAmount(net);

        return salaryRecordRepository.save(record);
    }

    @Transactional
    public SalaryRecord markPaid(Long id) {
        SalaryRecord record = salaryRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary record not found"));
        record.setStatus(SalaryStatus.PAID);
        record.setPaidDate(LocalDate.now());
        return salaryRecordRepository.save(record);
    }

    public BigDecimal getTotalPayroll(int month, int year) {
        return salaryRecordRepository.sumNetAmountByMonthAndYear(month, year);
    }
}
