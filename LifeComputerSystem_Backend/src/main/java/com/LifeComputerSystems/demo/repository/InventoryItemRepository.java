package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.InventoryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {
    List<InventoryItem> findByIsActiveTrue();
    List<InventoryItem> findByItem_IdAndIsActiveTrue(Long itemId);
    List<InventoryItem> findByItem_IdAndItemCategory_IdAndIsActiveTrue(Long itemId, Long itemCategoryId);
    List<InventoryItem> findByItemCategoryNameAndIsActiveTrue(String category);

    @Query("SELECT i FROM InventoryItem i WHERE i.isActive = true AND i.currentQty <= i.minStockLevel")
    List<InventoryItem> findLowStockItems();

    @Query("SELECT i FROM InventoryItem i WHERE i.isActive = true AND (LOWER(i.item.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(i.sku) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(i.itemCategory.name) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<InventoryItem> searchItems(@Param("query") String query);

    @Query("SELECT DISTINCT c.name FROM InventoryItem i JOIN i.itemCategory c WHERE i.isActive = true ORDER BY c.name")
    List<String> findDistinctCategories();

    long countByIsActiveTrue();

    @Query("SELECT COUNT(i) FROM InventoryItem i WHERE i.isActive = true AND i.currentQty <= i.minStockLevel")
    long countLowStockItems();
}
