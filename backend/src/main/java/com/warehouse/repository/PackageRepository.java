package com.warehouse.repository;

import com.warehouse.model.WarehousePackage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PackageRepository extends JpaRepository<WarehousePackage, Long> {
    List<WarehousePackage> findByCategory(String category);
    List<WarehousePackage> findByPriority(WarehousePackage.Priority priority);
    List<WarehousePackage> findByNameContainingIgnoreCase(String name);
    boolean existsByName(String name);
}
