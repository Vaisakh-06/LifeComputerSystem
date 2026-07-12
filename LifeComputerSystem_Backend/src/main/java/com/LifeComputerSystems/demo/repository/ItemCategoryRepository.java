package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.ItemCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemCategoryRepository extends JpaRepository<ItemCategory, Long> {
    List<ItemCategory> findByItemIdAndIsActiveTrueOrderByNameAsc(Long itemId);
    boolean existsByItemIdAndName(Long itemId, String name);
}
