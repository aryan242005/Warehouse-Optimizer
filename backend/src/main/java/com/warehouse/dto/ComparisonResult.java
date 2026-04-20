package com.warehouse.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComparisonResult {
    private OptimizationResult fractional;
    private OptimizationResult dp01;
    private OptimizationResult branchAndBound;
    private Double maxCapacity;
    private String bestAlgorithm;
    private String summary;
}
