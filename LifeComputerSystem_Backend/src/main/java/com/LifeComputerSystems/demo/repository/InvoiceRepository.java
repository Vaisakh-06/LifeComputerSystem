package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.enums.InvoiceStatus;
import com.LifeComputerSystems.demo.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findAllByOrderByCreatedAtDesc();
    List<Invoice> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Invoice> findByStatusOrderByCreatedAtDesc(InvoiceStatus status);
    Optional<Invoice> findTopByOrderByIdDesc();
    long countByStatus(InvoiceStatus status);

    @Query("SELECT COALESCE(SUM(i.totalAmount), 0) FROM Invoice i WHERE i.status = 'PAID' AND EXTRACT(MONTH FROM i.createdAt) = :month AND EXTRACT(YEAR FROM i.createdAt) = :year")
    BigDecimal sumPaidAmountByMonthAndYear(@Param("month") int month, @Param("year") int year);

    @Query("SELECT COALESCE(SUM(i.totalAmount), 0) FROM Invoice i WHERE i.status = 'PAID'")
    BigDecimal sumTotalPaidAmount();

    @Query("SELECT COALESCE(SUM(i.totalAmount), 0) FROM Invoice i WHERE i.status IN ('SENT', 'OVERDUE')")
    BigDecimal sumPendingAmount();
}
