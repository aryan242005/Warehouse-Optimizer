package com.warehouse.service;

import com.warehouse.dto.OptimizationResult;
import com.warehouse.model.WarehousePackage;
import com.warehouse.repository.PackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

import com.warehouse.repository.OptimizationRunRepository;

@Service
@RequiredArgsConstructor
public class PackageService {

    private final PackageRepository packageRepository;
    private final OptimizationRunRepository runRepository;

    @Transactional(readOnly = true)
    public List<WarehousePackage> getAllPackages() {
        return packageRepository.findAll();
    }

    @Transactional(readOnly = true)
    public WarehousePackage getPackageById(Long id) {
        return packageRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Package not found with id: " + id));
    }

    @Transactional
    public WarehousePackage createPackage(WarehousePackage pkg) {
        return packageRepository.save(pkg);
    }

    @Transactional
    public WarehousePackage updatePackage(Long id, WarehousePackage updated) {
        WarehousePackage existing = getPackageById(id);
        existing.setName(updated.getName());
        existing.setWeight(updated.getWeight());
        existing.setProfit(updated.getProfit());
        existing.setPriority(updated.getPriority());
        existing.setCategory(updated.getCategory());
        return packageRepository.save(existing);
    }

    @Transactional
    public void deletePackage(Long id) {
        if (!packageRepository.existsById(id)) {
            throw new NoSuchElementException("Package not found with id: " + id);
        }
        packageRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<WarehousePackage> searchPackages(String query) {
        return packageRepository.findByNameContainingIgnoreCase(query);
    }

    @Transactional(readOnly = true)
    public List<WarehousePackage> getByCategory(String category) {
        return packageRepository.findByCategory(category);
    }

    @Transactional(readOnly = true)
    public List<WarehousePackage> getByPriority(String priority) {
        return packageRepository.findByPriority(WarehousePackage.Priority.valueOf(priority.toUpperCase()));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStats() {
        List<WarehousePackage> all = packageRepository.findAll();
        double totalWeight = all.stream().mapToDouble(WarehousePackage::getWeight).sum();
        double totalProfit = all.stream().mapToDouble(WarehousePackage::getProfit).sum();
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalPackages", all.size());
        stats.put("totalWeight", Math.round(totalWeight * 100.0) / 100.0);
        stats.put("totalProfit", Math.round(totalProfit * 100.0) / 100.0);
        stats.put("avgWeight", all.isEmpty() ? 0 : Math.round((totalWeight / all.size()) * 100.0) / 100.0);
        stats.put("avgProfit", all.isEmpty() ? 0 : Math.round((totalProfit / all.size()) * 100.0) / 100.0);
        stats.put("totalRuns", runRepository.count());
        return stats;
    }
}
