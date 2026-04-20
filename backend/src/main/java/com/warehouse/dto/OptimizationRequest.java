package com.warehouse.dto;

import com.warehouse.model.OptimizationRun;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OptimizationRequest {
    private Double maxCapacity;
    private OptimizationRun.Algorithm algorithm; // FRACTIONAL | DP_01 | BRANCH_AND_BOUND
}
