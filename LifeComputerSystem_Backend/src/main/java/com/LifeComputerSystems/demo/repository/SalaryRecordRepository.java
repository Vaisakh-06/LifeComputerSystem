package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.enums.SalaryStatus;
import com.LifeComputerSystems.demo.model.SalaryRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface SalaryRecordRepository extends JpaRepository<SalaryRecord, Long> {
    List<SalaryRecord> findByMonthAndYearOrderByUserFullNameAsc(Integer month, Integer year);
    List<SalaryRecord> findByUserIdOrderByYearDescMonthDesc(Long userId);
    Optional<SalaryRecord> findByUserIdAndMonthAndYear(Long userId, Integer month, Integer year);
    long countByMonthAndYearAndStatus(Integer month, Integer year, SalaryStatus status);

    @Query("SELECT COALESCE(SUM(s.netAmount), 0) FROM SalaryRecord s WHERE s.month = :month AND s.year = :year")
    BigDecimal sumNetAmountByMonthAndYear(@Param("month") int month, @Param("year") int year);
}
