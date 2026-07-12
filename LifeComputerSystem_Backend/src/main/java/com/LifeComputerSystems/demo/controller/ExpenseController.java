package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.enums.ExpenseCategory;
import com.LifeComputerSystems.demo.model.Expense;
import com.LifeComputerSystems.demo.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Expense>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(expenseService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Expense>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(expenseService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Expense>> create(@RequestBody Map<String, Object> body) {
        Expense expense = new Expense();
        expense.setCategory(ExpenseCategory.valueOf(body.get("category").toString()));
        expense.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        expense.setAmount(new BigDecimal(body.get("amount").toString()));
        expense.setDate(LocalDate.parse(body.get("date").toString()));
        Long createdBy = body.containsKey("createdBy") ? Long.valueOf(body.get("createdBy").toString()) : null;
        return ResponseEntity.ok(ApiResponse.success("Expense recorded", expenseService.create(expense, createdBy)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Expense>> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Expense expense = new Expense();
        expense.setCategory(ExpenseCategory.valueOf(body.get("category").toString()));
        expense.setDescription(body.containsKey("description") ? body.get("description").toString() : null);
        expense.setAmount(new BigDecimal(body.get("amount").toString()));
        expense.setDate(LocalDate.parse(body.get("date").toString()));
        return ResponseEntity.ok(ApiResponse.success("Expense updated", expenseService.update(id, expense)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        expenseService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Expense deleted", null));
    }
}
