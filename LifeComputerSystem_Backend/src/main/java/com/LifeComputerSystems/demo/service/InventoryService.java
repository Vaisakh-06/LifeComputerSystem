package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.StockReferenceType;
import com.LifeComputerSystems.demo.enums.StockTransactionType;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.InventoryItem;
import com.LifeComputerSystems.demo.model.StockTransaction;
import com.LifeComputerSystems.demo.model.Supplier;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.InventoryItemRepository;
import com.LifeComputerSystems.demo.model.Item;
import com.LifeComputerSystems.demo.model.ItemCategory;
import com.LifeComputerSystems.demo.repository.ItemCategoryRepository;
import com.LifeComputerSystems.demo.repository.ItemRepository;
import com.LifeComputerSystems.demo.repository.StockTransactionRepository;
import com.LifeComputerSystems.demo.repository.SupplierRepository;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryItemRepository itemRepository;
    private final StockTransactionRepository transactionRepository;
    private final SupplierRepository supplierRepository;
    private final UserRepository userRepository;
    private final ItemRepository itemMasterRepository;
    private final ItemCategoryRepository itemCategoryRepository;

    public List<InventoryItem> getAll() {
        return itemRepository.findByIsActiveTrue();
    }

    public InventoryItem getById(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found"));
    }

    public List<InventoryItem> search(String query) {
        return itemRepository.searchItems(query);
    }

    public List<InventoryItem> getByCategory(String category) {
        return itemRepository.findByItemCategoryNameAndIsActiveTrue(category);
    }

    public List<InventoryItem> getLowStock() {
        return itemRepository.findLowStockItems();
    }

    public List<String> getCategories() {
        return itemRepository.findDistinctCategories();
    }

    @Transactional
    public InventoryItem create(InventoryItem item, Long supplierId, Long itemId, Long categoryId) {
        Item itemMaster = itemMasterRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        ItemCategory category = itemCategoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        item.setItem(itemMaster);
        item.setItemCategory(category);

        if (supplierId != null) {
            Supplier supplier = supplierRepository.findById(supplierId)
                    .orElseThrow(() -> new ResourceNotFoundException("Supplier not found"));
            item.setSupplier(supplier);
        }
        if (item.getInitialQty() == null) {
            item.setInitialQty(0);
        }
        item.setCurrentQty(item.getInitialQty());
        item.setSoldQty(0);
        if (item.getIsActive() == null) {
            item.setIsActive(true);
        }
        return itemRepository.save(item);
    }

    @Transactional
    public InventoryItem update(Long id, InventoryItem updated, Long supplierId, Long itemId, Long categoryId) {
        InventoryItem item = getById(id);
        
        Item itemMaster = itemMasterRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        ItemCategory category = itemCategoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        
        item.setItem(itemMaster);
        item.setItemCategory(category);
        item.setSku(updated.getSku());
        item.setDescription(updated.getDescription());
        item.setMinStockLevel(updated.getMinStockLevel());
        item.setPurchasePrice(updated.getPurchasePrice());
        item.setUnit(updated.getUnit());
        item.setBrand(updated.getBrand());
        if (supplierId != null) {
            Supplier supplier = supplierRepository.findById(supplierId)
                    .orElseThrow(() -> new ResourceNotFoundException("Supplier not found"));
            item.setSupplier(supplier);
        } else {
            item.setSupplier(null);
        }
        return itemRepository.save(item);
    }

    @Transactional
    public StockTransaction addStock(Long itemId, int quantity, Long performedById, String notes) {
        InventoryItem item = getById(itemId);
        item.setCurrentQty(item.getCurrentQty() + quantity);
        itemRepository.save(item);

        User performer = userRepository.findById(performedById)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        StockTransaction tx = StockTransaction.builder()
                .item(item)
                .type(StockTransactionType.IN)
                .quantity(quantity)
                .referenceType(StockReferenceType.MANUAL)
                .performedBy(performer)
                .notes(notes)
                .build();
        return transactionRepository.save(tx);
    }

    @Transactional
    public StockTransaction removeStock(Long itemId, int quantity, Long performedById, String notes) {
        InventoryItem item = getById(itemId);
        if (item.getCurrentQty() < quantity) {
            throw new RuntimeException("Insufficient stock. Available: " + item.getCurrentQty());
        }
        item.setCurrentQty(item.getCurrentQty() - quantity);
        item.setSoldQty(item.getSoldQty() + quantity);
        itemRepository.save(item);

        User performer = userRepository.findById(performedById)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        StockTransaction tx = StockTransaction.builder()
                .item(item)
                .type(StockTransactionType.OUT)
                .quantity(quantity)
                .referenceType(StockReferenceType.MANUAL)
                .performedBy(performer)
                .notes(notes)
                .build();
        return transactionRepository.save(tx);
    }

    public List<StockTransaction> getTransactions(Long itemId) {
        return transactionRepository.findByItemIdOrderByCreatedAtDesc(itemId);
    }

    @Transactional
    public void deactivate(Long id) {
        InventoryItem item = getById(id);
        item.setIsActive(false);
        itemRepository.save(item);
    }

    public long countActive() {
        return itemRepository.countByIsActiveTrue();
    }

    public long countLowStock() {
        return itemRepository.countLowStockItems();
    }
}
