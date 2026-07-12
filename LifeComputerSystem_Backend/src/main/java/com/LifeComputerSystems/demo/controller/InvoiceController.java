package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.InvoiceStatus;
import com.LifeComputerSystems.demo.model.Invoice;
import com.LifeComputerSystems.demo.model.InvoiceItem;
import com.LifeComputerSystems.demo.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Invoice>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(invoiceService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Invoice>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(invoiceService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Invoice>> create(@RequestBody Map<String, Object> body) {
        Invoice inv = new Invoice();
        inv.setNotes(body.containsKey("notes") ? body.get("notes").toString() : null);
        inv.setDueDate(body.containsKey("dueDate") ? LocalDate.parse(body.get("dueDate").toString()) : null);
        inv.setVatRate(body.containsKey("vatRate") ? new BigDecimal(body.get("vatRate").toString()) : new BigDecimal("10.00"));
        inv.setPaymentMethod(body.containsKey("paymentMethod") ? body.get("paymentMethod").toString() : null);

        List<InvoiceItem> items = new ArrayList<>();
        if (body.containsKey("items")) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsList = (List<Map<String, Object>>) body.get("items");
            for (Map<String, Object> itemMap : itemsList) {
                InvoiceItem item = new InvoiceItem();
                item.setDescription(itemMap.get("description").toString());
                item.setQuantity(Integer.parseInt(itemMap.get("quantity").toString()));
                item.setUnitPrice(new BigDecimal(itemMap.get("unitPrice").toString()));
                item.setHsnCode(itemMap.containsKey("hsnCode") ? itemMap.get("hsnCode").toString() : null);
                item.setInvoice(inv);
                items.add(item);
            }
        }
        inv.setItems(items);

        Long customerId = Long.valueOf(body.get("customerId").toString());
        Long createdBy = body.containsKey("createdBy") ? Long.valueOf(body.get("createdBy").toString()) : null;
        return ResponseEntity.ok(ApiResponse.success("Invoice created", invoiceService.create(inv, customerId, createdBy)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Invoice>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        InvoiceStatus status = InvoiceStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(ApiResponse.success("Status updated", invoiceService.updateStatus(id, status)));
    }
}
