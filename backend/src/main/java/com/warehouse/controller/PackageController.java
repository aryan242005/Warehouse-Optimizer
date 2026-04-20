package com.warehouse.controller;

import com.warehouse.model.WarehousePackage;
import com.warehouse.service.PackageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/packages")
@RequiredArgsConstructor
public class PackageController {

    private final PackageService packageService;

    @GetMapping
    public ResponseEntity<List<WarehousePackage>> getAllPackages(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority) {

        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(packageService.searchPackages(search));
        }
        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(packageService.getByCategory(category));
        }
        if (priority != null && !priority.isBlank()) {
            return ResponseEntity.ok(packageService.getByPriority(priority));
        }
        return ResponseEntity.ok(packageService.getAllPackages());
    }

    @GetMapping("/{id}")
    public ResponseEntity<WarehousePackage> getPackage(@PathVariable Long id) {
        return ResponseEntity.ok(packageService.getPackageById(id));
    }

    @PostMapping
    public ResponseEntity<WarehousePackage> createPackage(@RequestBody WarehousePackage pkg) {
        return ResponseEntity.ok(packageService.createPackage(pkg));
    }

    @PutMapping("/{id}")
    public ResponseEntity<WarehousePackage> updatePackage(@PathVariable Long id,
                                                          @RequestBody WarehousePackage pkg) {
        return ResponseEntity.ok(packageService.updatePackage(id, pkg));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deletePackage(@PathVariable Long id) {
        packageService.deletePackage(id);
        return ResponseEntity.ok(Map.of("message", "Package deleted successfully"));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(packageService.getStats());
    }
}
