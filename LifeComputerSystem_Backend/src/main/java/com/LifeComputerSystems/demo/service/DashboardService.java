package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.ProjectStatus;
import com.LifeComputerSystems.demo.enums.TaskStatus;
import com.LifeComputerSystems.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final InvoiceRepository invoiceRepository;
    private final ExpenseRepository expenseRepository;
    private final CustomerRepository customerRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    public Map<String, Object> getAdminDashboard() {
        Map<String, Object> data = new HashMap<>();
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        // KPIs
        data.put("totalEmployees", userRepository.countByIsActiveTrue());
        data.put("activeProjects", projectRepository.countByStatus(ProjectStatus.ACTIVE));
        data.put("completedProjects", projectRepository.countByStatus(ProjectStatus.COMPLETED));
        data.put("pendingTasks", taskRepository.countByStatus(TaskStatus.TODO) + taskRepository.countByStatus(TaskStatus.IN_PROGRESS));
        data.put("lowStockItems", inventoryItemRepository.countLowStockItems());
        data.put("totalInventoryItems", inventoryItemRepository.countByIsActiveTrue());
        data.put("totalCustomers", customerRepository.countByIsActiveTrue());

        // Financial
        BigDecimal revenue = invoiceRepository.sumTotalPaidAmount();
        BigDecimal expenses = expenseRepository.sumTotalAmount();
        data.put("totalRevenue", revenue != null ? revenue : BigDecimal.ZERO);
        data.put("totalExpenses", expenses != null ? expenses : BigDecimal.ZERO);
        data.put("pendingInvoices", invoiceRepository.sumPendingAmount());

        BigDecimal monthlyRevenue = invoiceRepository.sumPaidAmountByMonthAndYear(month, year);
        BigDecimal monthlyExpenses = expenseRepository.sumAmountByMonthAndYear(month, year);
        data.put("monthlyRevenue", monthlyRevenue != null ? monthlyRevenue : BigDecimal.ZERO);
        data.put("monthlyExpenses", monthlyExpenses != null ? monthlyExpenses : BigDecimal.ZERO);

        // Pending leave requests
        data.put("pendingLeaveRequests", leaveRequestRepository.countByStatus(com.LifeComputerSystems.demo.enums.LeaveStatus.PENDING));

        return data;
    }

    public Map<String, Object> getWorkerDashboard(Long userId) {
        Map<String, Object> data = new HashMap<>();
        data.put("myTasks", taskRepository.countByAssignedToIdAndStatus(userId, TaskStatus.TODO));
        data.put("myInProgress", taskRepository.countByAssignedToIdAndStatus(userId, TaskStatus.IN_PROGRESS));
        data.put("myCompleted", taskRepository.countByAssignedToIdAndStatus(userId, TaskStatus.DONE));
        return data;
    }
}
