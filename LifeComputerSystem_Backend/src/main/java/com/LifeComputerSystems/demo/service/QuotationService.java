package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.QuotationStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.*;
import com.LifeComputerSystems.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public List<Quotation> getAll() { return quotationRepository.findAllByOrderByCreatedAtDesc(); }

    public Quotation getById(Long id) {
        return quotationRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quotation not found"));
    }

    public List<Quotation> getByCustomer(Long customerId) {
        return quotationRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    @Transactional
    public Quotation create(Quotation quotation, Long customerId, Long createdById) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        quotation.setCustomer(customer);

        if (createdById != null) {
            User creator = userRepository.findById(createdById).orElse(null);
            quotation.setCreatedBy(creator);
        }

        String number = generateQuotationNumber();
        quotation.setQuotationNumber(number);
        quotation.setStatus(QuotationStatus.DRAFT);

        recalculate(quotation);
        return quotationRepository.save(quotation);
    }

    @Transactional
    public Quotation update(Long id, Quotation updated) {
        Quotation q = getById(id);
        q.setNotes(updated.getNotes());
        q.setValidUntil(updated.getValidUntil());
        q.setDiscount(updated.getDiscount());
        q.setVatRate(updated.getVatRate());
        q.getItems().clear();
        q.getItems().addAll(updated.getItems());
        q.getItems().forEach(item -> item.setQuotation(q));
        recalculate(q);
        return quotationRepository.save(q);
    }

    @Transactional
    public Quotation updateStatus(Long id, QuotationStatus status) {
        Quotation q = getById(id);
        q.setStatus(status);
        return quotationRepository.save(q);
    }

    private void recalculate(Quotation q) {
        BigDecimal subtotal = BigDecimal.ZERO;
        for (QuotationItem item : q.getItems()) {
            BigDecimal amount = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            item.setAmount(amount);
            subtotal = subtotal.add(amount);
        }
        q.setSubtotal(subtotal);
        BigDecimal afterDiscount = subtotal.subtract(q.getDiscount() != null ? q.getDiscount() : BigDecimal.ZERO);
        BigDecimal vatAmount = afterDiscount.multiply(q.getVatRate()).divide(BigDecimal.valueOf(100));
        q.setVatAmount(vatAmount);
        q.setTotalAmount(afterDiscount.add(vatAmount));
    }

    private String generateQuotationNumber() {
        var last = quotationRepository.findTopByOrderByIdDesc();
        long nextId = last.map(q -> q.getId() + 1).orElse(1L);
        return String.format("QT-%05d", nextId);
    }
}
