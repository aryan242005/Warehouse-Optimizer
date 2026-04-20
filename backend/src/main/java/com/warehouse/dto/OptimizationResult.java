package com.warehouse.dto;

import com.warehouse.model.WarehousePackage;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OptimizationResult {

    private String algorithm;
    private String algorithmDescription;
    private Double maxCapacity;
    private Double totalProfit;
    private Double totalWeight;
    private Double unusedCapacity;
    private Double efficiency;       // percentage
    private Integer selectedCount;
    private Long executionTimeMs;
    private List<SelectedPackageDTO> selectedPackages;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SelectedPackageDTO {
        private Long id;
        private String name;
        private Double weight;
        private Double profit;
        private Double fraction;      // 1.0 for 0/1, 0–1 for fractional
        private Double effectiveWeight; // weight * fraction
        private Double effectiveProfit; // profit * fraction
        private String priority;
        private String category;
    }
}
