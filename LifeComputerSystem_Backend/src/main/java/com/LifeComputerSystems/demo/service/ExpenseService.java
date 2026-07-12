package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.Expense;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.ExpenseRepository;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public List<Expense> getAll() { return expenseRepository.findAllByOrderByDateDesc(); }

    public Expense getById(Long id) {
        return expenseRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Expense not found"));
    }

    public List<Expense> getByProject(Long projectId) {
        return expenseRepository.findByProjectIdOrderByDateDesc(projectId);
    }

    @Transactional
    public Expense create(Expense expense, Long createdById) {
        if (createdById != null) {
            User user = userRepository.findById(createdById).orElse(null);
            expense.setCreatedBy(user);
        }
        return expenseRepository.save(expense);
    }

    @Transactional
    public Expense update(Long id, Expense updated) {
        Expense e = getById(id);
        e.setCategory(updated.getCategory());
        e.setDescription(updated.getDescription());
        e.setAmount(updated.getAmount());
        e.setDate(updated.getDate());
        return expenseRepository.save(e);
    }

    @Transactional
    public void delete(Long id) { expenseRepository.deleteById(id); }

    public BigDecimal getMonthlyTotal(int month, int year) { return expenseRepository.sumAmountByMonthAndYear(month, year); }
    public BigDecimal getTotalExpenses() { return expenseRepository.sumTotalAmount(); }
}
