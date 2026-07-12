package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.InvoiceStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.*;
import com.LifeComputerSystems.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public List<Invoice> getAll() { return invoiceRepository.findAllByOrderByCreatedAtDesc(); }

    public Invoice getById(Long id) {
        return invoiceRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));
    }

    public List<Invoice> getByCustomer(Long customerId) {
        return invoiceRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    @Transactional
    public Invoice create(Invoice invoice, Long customerId, Long createdById) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        invoice.setCustomer(customer);

        if (createdById != null) {
            User creator = userRepository.findById(createdById).orElse(null);
            invoice.setCreatedBy(creator);
        }

        String number = generateInvoiceNumber();
        invoice.setInvoiceNumber(number);
        invoice.setStatus(InvoiceStatus.DRAFT);

        recalculate(invoice);
        return invoiceRepository.save(invoice);
    }

    @Transactional
    public Invoice updateStatus(Long id, InvoiceStatus status) {
        Invoice inv = getById(id);
        inv.setStatus(status);
        if (status == InvoiceStatus.PAID) {
            inv.setPaidDate(LocalDate.now());
        }
        return invoiceRepository.save(inv);
    }

    private void recalculate(Invoice inv) {
        BigDecimal subtotal = BigDecimal.ZERO;
        for (InvoiceItem item : inv.getItems()) {
            BigDecimal amount = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            item.setAmount(amount);
            subtotal = subtotal.add(amount);
        }
        inv.setSubtotal(subtotal);
        BigDecimal vatAmount = subtotal.multiply(inv.getVatRate()).divide(BigDecimal.valueOf(100));
        inv.setVatAmount(vatAmount);
        inv.setTotalAmount(subtotal.add(vatAmount));
    }

    private String generateInvoiceNumber() {
        var last = invoiceRepository.findTopByOrderByIdDesc();
        long nextId = last.map(i -> i.getId() + 1).orElse(1L);
        return String.format("INV-%05d", nextId);
    }

    public BigDecimal getTotalRevenue() { return invoiceRepository.sumTotalPaidAmount(); }
    public BigDecimal getPendingAmount() { return invoiceRepository.sumPendingAmount(); }
    public BigDecimal getMonthlyRevenue(int month, int year) { return invoiceRepository.sumPaidAmountByMonthAndYear(month, year); }
}
