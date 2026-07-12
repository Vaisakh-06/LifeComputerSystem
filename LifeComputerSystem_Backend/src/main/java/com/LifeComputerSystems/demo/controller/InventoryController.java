package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.model.InventoryItem;
import com.LifeComputerSystems.demo.model.StockTransaction;
import com.LifeComputerSystems.demo.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<InventoryItem>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InventoryItem>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getById(id)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<InventoryItem>>> search(@RequestParam String q) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.search(q)));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<ApiResponse<List<InventoryItem>>> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getByCategory(category)));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<InventoryItem>>> getLowStock() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getLowStock()));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getCategories()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InventoryItem>> create(@RequestBody Map<String, Object> body) {
        InventoryItem item = new InventoryItem();
        item.setSku(body.containsKey("sku") ? body.get("sku").toString() : null);
        item.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        item.setInitialQty(body.containsKey("initialQty") ? Integer.parseInt(body.get("initialQty").toString()) : 0);
        item.setMinStockLevel(body.containsKey("minStockLevel") ? Integer.parseInt(body.get("minStockLevel").toString()) : 0);
        item.setPurchasePrice(body.containsKey("purchasePrice") ? new BigDecimal(body.get("purchasePrice").toString()) : null);
        item.setUnit(body.containsKey("unit") ? body.get("unit").toString() : "pcs");
        item.setBrand(body.containsKey("brand") ? body.get("brand").toString() : null);
        Long supplierId = body.containsKey("supplierId") ? Long.valueOf(body.get("supplierId").toString()) : null;
        Long itemId = Long.valueOf(body.get("itemId").toString());
        Long categoryId = Long.valueOf(body.get("categoryId").toString());
        return ResponseEntity.ok(ApiResponse.success("Item created", inventoryService.create(item, supplierId, itemId, categoryId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<InventoryItem>> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        InventoryItem item = new InventoryItem();
        item.setSku(body.containsKey("sku") ? body.get("sku").toString() : null);
        item.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        item.setMinStockLevel(body.containsKey("minStockLevel") ? Integer.parseInt(body.get("minStockLevel").toString()) : 0);
        item.setPurchasePrice(body.containsKey("purchasePrice") ? new BigDecimal(body.get("purchasePrice").toString()) : null);
        item.setUnit(body.containsKey("unit") ? body.get("unit").toString() : "pcs");
        item.setBrand(body.containsKey("brand") ? body.get("brand").toString() : null);
        Long supplierId = body.containsKey("supplierId") ? Long.valueOf(body.get("supplierId").toString()) : null;
        Long itemId = Long.valueOf(body.get("itemId").toString());
        Long categoryId = Long.valueOf(body.get("categoryId").toString());
        return ResponseEntity.ok(ApiResponse.success("Item updated", inventoryService.update(id, item, supplierId, itemId, categoryId)));
    }

    @PostMapping("/{id}/add-stock")
    public ResponseEntity<ApiResponse<StockTransaction>> addStock(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        int qty = Integer.parseInt(body.get("quantity").toString());
        Long performedBy = Long.valueOf(body.get("performedBy").toString());
        String notes = body.containsKey("notes") ? body.get("notes").toString() : null;
        return ResponseEntity.ok(ApiResponse.success("Stock added", inventoryService.addStock(id, qty, performedBy, notes)));
    }

    @PostMapping("/{id}/remove-stock")
    public ResponseEntity<ApiResponse<StockTransaction>> removeStock(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        int qty = Integer.parseInt(body.get("quantity").toString());
        Long performedBy = Long.valueOf(body.get("performedBy").toString());
        String notes = body.containsKey("notes") ? body.get("notes").toString() : null;
        return ResponseEntity.ok(ApiResponse.success("Stock removed", inventoryService.removeStock(id, qty, performedBy, notes)));
    }

    @GetMapping("/{id}/transactions")
    public ResponseEntity<ApiResponse<List<StockTransaction>>> getTransactions(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getTransactions(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deactivate(@PathVariable Long id) {
        inventoryService.deactivate(id);
        return ResponseEntity.ok(ApiResponse.success("Item deactivated", null));
    }
}
