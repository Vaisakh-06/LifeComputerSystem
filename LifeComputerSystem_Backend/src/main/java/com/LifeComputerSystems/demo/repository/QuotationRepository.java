package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.enums.QuotationStatus;
import com.LifeComputerSystems.demo.model.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    List<Quotation> findAllByOrderByCreatedAtDesc();
    List<Quotation> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Quotation> findByStatusOrderByCreatedAtDesc(QuotationStatus status);
    Optional<Quotation> findTopByOrderByIdDesc();
    long countByStatus(QuotationStatus status);
}
