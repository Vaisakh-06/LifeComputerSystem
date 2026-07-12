package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.QuotationStatus;
import com.LifeComputerSystems.demo.model.Quotation;
import com.LifeComputerSystems.demo.model.QuotationItem;
import com.LifeComputerSystems.demo.service.QuotationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quotations")
@RequiredArgsConstructor
public class QuotationController {

    private final QuotationService quotationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Quotation>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(quotationService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Quotation>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(quotationService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Quotation>> create(@RequestBody Map<String, Object> body) {
        Quotation q = new Quotation();
        q.setNotes(body.containsKey("notes") ? body.get("notes").toString() : null);
        q.setValidUntil(body.containsKey("validUntil") ? LocalDate.parse(body.get("validUntil").toString()) : null);
        q.setDiscount(body.containsKey("discount") ? new BigDecimal(body.get("discount").toString()) : BigDecimal.ZERO);
        q.setVatRate(body.containsKey("vatRate") ? new BigDecimal(body.get("vatRate").toString()) : new BigDecimal("10.00"));

        List<QuotationItem> items = new ArrayList<>();
        if (body.containsKey("items")) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsList = (List<Map<String, Object>>) body.get("items");
            for (Map<String, Object> itemMap : itemsList) {
                QuotationItem item = new QuotationItem();
                item.setDescription(itemMap.get("description").toString());
                item.setQuantity(Integer.parseInt(itemMap.get("quantity").toString()));
                item.setUnitPrice(new BigDecimal(itemMap.get("unitPrice").toString()));
                item.setQuotation(q);
                items.add(item);
            }
        }
        q.setItems(items);

        Long customerId = Long.valueOf(body.get("customerId").toString());
        Long createdBy = body.containsKey("createdBy") ? Long.valueOf(body.get("createdBy").toString()) : null;
        return ResponseEntity.ok(ApiResponse.success("Quotation created", quotationService.create(q, customerId, createdBy)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Quotation>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        QuotationStatus status = QuotationStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(ApiResponse.success("Status updated", quotationService.updateStatus(id, status)));
    }
}
