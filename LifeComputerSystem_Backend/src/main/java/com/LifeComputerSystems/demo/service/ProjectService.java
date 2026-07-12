package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.ProjectStage;
import com.LifeComputerSystems.demo.enums.ProjectStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.*;
import com.LifeComputerSystems.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectWorkerRepository workerRepository;
    private final ProjectComponentRepository componentRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final InventoryItemRepository itemRepository;

    public List<Project> getAll() { return projectRepository.findAllByOrderByCreatedAtDesc(); }

    public List<Project> getByStatus(ProjectStatus status) { return projectRepository.findByStatusOrderByCreatedAtDesc(status); }

    public Project getById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    @Transactional
    public Project create(Project project, Long customerId) {
        if (customerId != null) {
            Customer customer = customerRepository.findById(customerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
            project.setCustomer(customer);
        }
        project.setCurrentStage(ProjectStage.QUOTATION);
        project.setStatus(ProjectStatus.ACTIVE);
        project.setProgressPercent(0);
        return projectRepository.save(project);
    }

    @Transactional
    public Project update(Long id, Project updated) {
        Project p = getById(id);
        p.setName(updated.getName());
        p.setDescription(updated.getDescription());
        p.setPriority(updated.getPriority());
        p.setEstimatedCompletion(updated.getEstimatedCompletion());
        // Do not update totalCost here, as it is managed by components
        return projectRepository.save(p);
    }

    @Transactional
    public Project updateStage(Long id, ProjectStage stage, int progressPercent) {
        Project p = getById(id);
        p.setCurrentStage(stage);
        p.setProgressPercent(progressPercent);
        if (stage == ProjectStage.DELIVERED) {
            p.setStatus(ProjectStatus.COMPLETED);
            p.setActualCompletion(java.time.LocalDate.now());
        } else {
            p.setStatus(ProjectStatus.ACTIVE);
            p.setActualCompletion(null);
        }
        return projectRepository.save(p);
    }

    @Transactional
    public ProjectWorker assignWorker(Long projectId, Long userId, String roleInProject) {
        if (workerRepository.existsByProjectIdAndUserId(projectId, userId)) {
            throw new RuntimeException("Worker already assigned to project");
        }
        Project project = getById(projectId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        ProjectWorker pw = ProjectWorker.builder()
                .project(project).user(user)
                .assignedDate(java.time.LocalDate.now())
                .roleInProject(roleInProject).build();
        return workerRepository.save(pw);
    }

    @Transactional
    public void removeWorker(Long projectId, Long userId) {
        workerRepository.deleteByProjectIdAndUserId(projectId, userId);
    }

    public List<ProjectWorker> getWorkers(Long projectId) {
        return workerRepository.findByProjectId(projectId);
    }

    @Transactional
    public List<ProjectComponent> getComponents(Long projectId) {
        Project project = getById(projectId);
        return normalizeComponents(project);
    }

    @Transactional
    public ProjectComponent addComponent(Long projectId, Long itemId, int quantity) {
        if (quantity < 1) {
            throw new RuntimeException("Quantity must be at least 1");
        }

        Project project = getById(projectId);
        InventoryItem item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        BigDecimal unitPrice = getAveragePurchasePriceForProduct(item);
        String productKey = getProductKey(item);

        List<ProjectComponent> components = componentRepository.findByProjectId(projectId);
        List<ProjectComponent> matchingComponents = components.stream()
                .filter(component -> getProductKey(component.getItem()).equals(productKey))
                .toList();

        ProjectComponent pc;
        if (matchingComponents.isEmpty()) {
            pc = ProjectComponent.builder()
                    .project(project)
                    .item(item)
                    .quantityRequired(quantity)
                    .unitPrice(unitPrice)
                    .build();
            pc = componentRepository.save(pc);
        } else {
            pc = matchingComponents.get(0);
            int existingQuantity = matchingComponents.stream()
                    .mapToInt(component -> component.getQuantityRequired() == null ? 0 : component.getQuantityRequired())
                    .sum();
            pc.setItem(item);
            pc.setQuantityRequired(existingQuantity + quantity);
            pc.setUnitPrice(unitPrice);
            pc = componentRepository.save(pc);

            if (matchingComponents.size() > 1) {
                componentRepository.deleteAll(matchingComponents.subList(1, matchingComponents.size()));
            }
        }

        normalizeComponents(project);
        return pc;
    }

    @Transactional
    public void removeComponent(Long projectId, Long componentId) {
        Project project = getById(projectId);
        ProjectComponent component = componentRepository.findById(componentId)
                .orElseThrow(() -> new ResourceNotFoundException("Component not found"));
        if (!component.getProject().getId().equals(projectId)) {
            throw new RuntimeException("Component does not belong to this project");
        }

        componentRepository.delete(component);
        recalculateProjectTotal(project, componentRepository.findByProjectId(projectId));
    }

    public long countByStatus(ProjectStatus status) { return projectRepository.countByStatus(status); }

    private List<ProjectComponent> normalizeComponents(Project project) {
        List<ProjectComponent> components = componentRepository.findByProjectId(project.getId());
        Map<String, ProjectComponent> componentsByProduct = new LinkedHashMap<>();
        List<ProjectComponent> duplicateComponents = new ArrayList<>();
        boolean changed = false;

        for (ProjectComponent component : components) {
            String productKey = getProductKey(component.getItem());
            BigDecimal averagePrice = getAveragePurchasePriceForProduct(component.getItem());

            if (component.getUnitPrice() == null) {
                component.setUnitPrice(averagePrice);
                changed = true;
            }

            ProjectComponent existing = componentsByProduct.get(productKey);
            if (existing == null) {
                componentsByProduct.put(productKey, component);
                continue;
            }

            int existingQuantity = existing.getQuantityRequired() == null ? 0 : existing.getQuantityRequired();
            int duplicateQuantity = component.getQuantityRequired() == null ? 0 : component.getQuantityRequired();
            existing.setQuantityRequired(existingQuantity + duplicateQuantity);
            existing.setUnitPrice(getAveragePurchasePriceForProduct(existing.getItem()));
            duplicateComponents.add(component);
            changed = true;
        }

        if (!duplicateComponents.isEmpty()) {
            componentRepository.deleteAll(duplicateComponents);
        }

        if (changed) {
            componentRepository.saveAll(componentsByProduct.values());
            componentRepository.flush();
            components = componentRepository.findByProjectId(project.getId());
        } else {
            components = new ArrayList<>(componentsByProduct.values());
        }

        recalculateProjectTotal(project, components);
        return components;
    }

    private void recalculateProjectTotal(Project project, List<ProjectComponent> components) {
        BigDecimal total = components.stream()
                .map(component -> getComponentUnitPrice(component)
                        .multiply(BigDecimal.valueOf(component.getQuantityRequired() == null ? 0 : component.getQuantityRequired())))
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        project.setTotalCost(total);
        projectRepository.save(project);
    }

    private BigDecimal getComponentUnitPrice(ProjectComponent component) {
        if (component.getUnitPrice() != null) {
            return component.getUnitPrice();
        }

        return getAveragePurchasePriceForProduct(component.getItem());
    }

    private BigDecimal getAveragePurchasePriceForProduct(InventoryItem item) {
        if (item == null) {
            return BigDecimal.ZERO;
        }

        if (item.getItem() == null || item.getItem().getId() == null) {
            return item.getPurchasePrice() == null ? BigDecimal.ZERO : item.getPurchasePrice();
        }

        List<InventoryItem> productInventoryItems = item.getItemCategory() != null && item.getItemCategory().getId() != null
                ? itemRepository.findByItem_IdAndItemCategory_IdAndIsActiveTrue(item.getItem().getId(), item.getItemCategory().getId())
                : itemRepository.findByItem_IdAndIsActiveTrue(item.getItem().getId());
        BigDecimal total = BigDecimal.ZERO;
        int pricedItemCount = 0;

        for (InventoryItem productInventoryItem : productInventoryItems) {
            if (productInventoryItem.getPurchasePrice() == null) {
                continue;
            }

            total = total.add(productInventoryItem.getPurchasePrice());
            pricedItemCount++;
        }

        if (pricedItemCount == 0) {
            return item.getPurchasePrice() == null ? BigDecimal.ZERO : item.getPurchasePrice();
        }

        return total.divide(BigDecimal.valueOf(pricedItemCount), 2, RoundingMode.HALF_UP);
    }

    private String getProductKey(InventoryItem item) {
        if (item == null) {
            return "missing";
        }

        if (item.getItem() != null && item.getItem().getId() != null) {
            String categoryId = item.getItemCategory() != null && item.getItemCategory().getId() != null
                    ? item.getItemCategory().getId().toString()
                    : "no-category";
            return item.getItem().getId() + ":" + categoryId;
        }

        return item.getId() == null ? "missing" : "inventory:" + item.getId();
    }
}
