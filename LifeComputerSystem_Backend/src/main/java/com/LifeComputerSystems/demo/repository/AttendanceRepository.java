package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByUserIdAndDateBetweenOrderByDateDesc(Long userId, LocalDate startDate, LocalDate endDate);
    Optional<Attendance> findByUserIdAndDate(Long userId, LocalDate date);
    List<Attendance> findByDateOrderByUserFullNameAsc(LocalDate date);

    @Query("SELECT a FROM Attendance a WHERE EXTRACT(MONTH FROM a.date) = :month AND EXTRACT(YEAR FROM a.date) = :year ORDER BY a.date DESC")
    List<Attendance> findByMonthAndYear(@Param("month") int month, @Param("year") int year);

    @Query("SELECT a FROM Attendance a WHERE a.user.id = :userId AND EXTRACT(MONTH FROM a.date) = :month AND EXTRACT(YEAR FROM a.date) = :year ORDER BY a.date ASC")
    List<Attendance> findByUserIdAndMonthAndYear(@Param("userId") Long userId, @Param("month") int month, @Param("year") int year);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.user.id = :userId AND a.status = 'PRESENT' AND EXTRACT(MONTH FROM a.date) = :month AND EXTRACT(YEAR FROM a.date) = :year")
    long countPresentDays(@Param("userId") Long userId, @Param("month") int month, @Param("year") int year);

    @Query("SELECT COALESCE(SUM(a.overtimeHours), 0) FROM Attendance a WHERE a.user.id = :userId AND EXTRACT(MONTH FROM a.date) = :month AND EXTRACT(YEAR FROM a.date) = :year")
    java.math.BigDecimal sumOvertimeHours(@Param("userId") Long userId, @Param("month") int month, @Param("year") int year);
}
