package com.LifeComputerSystems.demo.controller;

import com.LifeComputerSystems.demo.dto.response.ApiResponse;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.Item;
import com.LifeComputerSystems.demo.model.ItemCategory;
import com.LifeComputerSystems.demo.repository.ItemCategoryRepository;
import com.LifeComputerSystems.demo.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemRepository itemRepository;
    private final ItemCategoryRepository itemCategoryRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Item>>> getItems() {
        return ResponseEntity.ok(ApiResponse.success(itemRepository.findByIsActiveTrueOrderByNameAsc()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Item>> createItem(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Item name cannot be empty");
        }
        if (itemRepository.existsByName(name)) {
            throw new IllegalArgumentException("Item already exists");
        }
        Item item = Item.builder().name(name).isActive(true).build();
        return ResponseEntity.ok(ApiResponse.success("Item created", itemRepository.save(item)));
    }

    @GetMapping("/{itemId}/categories")
    public ResponseEntity<ApiResponse<List<ItemCategory>>> getCategories(@PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.success(itemCategoryRepository.findByItemIdAndIsActiveTrueOrderByNameAsc(itemId)));
    }

    @PostMapping("/{itemId}/categories")
    public ResponseEntity<ApiResponse<ItemCategory>> createCategory(@PathVariable Long itemId, @RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Category name cannot be empty");
        }
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        if (itemCategoryRepository.existsByItemIdAndName(itemId, name)) {
            throw new IllegalArgumentException("Category already exists for this item");
        }
        ItemCategory category = ItemCategory.builder().name(name).item(item).isActive(true).build();
        return ResponseEntity.ok(ApiResponse.success("Category created", itemCategoryRepository.save(category)));
    }
}
