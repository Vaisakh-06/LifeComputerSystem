package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByIsActiveTrueOrderByNameAsc();
    boolean existsByName(String name);
}
