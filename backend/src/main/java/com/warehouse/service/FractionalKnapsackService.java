package com.warehouse.service;

import com.warehouse.dto.OptimizationResult;
import com.warehouse.model.WarehousePackage;
import org.springframework.stereotype.Service;

import java.util.*;
@Service
public class FractionalKnapsackService {

    public OptimizationResult solve(List<WarehousePackage> packages, double maxCapacity) {
        long startTime = System.currentTimeMillis();

        List<WarehousePackage> sorted = new ArrayList<>(packages);
        sorted.sort((a, b) -> Double.compare(
                b.getProfit() / b.getWeight(),
                a.getProfit() / a.getWeight()
        ));

        double remainingCapacity = maxCapacity;
        double totalProfit = 0.0;
        double totalWeight = 0.0;
        List<OptimizationResult.SelectedPackageDTO> selected = new ArrayList<>();

        for (WarehousePackage pkg : sorted) {
            if (remainingCapacity <= 0) break;

            double fraction;
            if (pkg.getWeight() <= remainingCapacity) {
                fraction = 1.0;
            } else {
                fraction = remainingCapacity / pkg.getWeight();
            }

            double effWeight = pkg.getWeight() * fraction;
            double effProfit = pkg.getProfit() * fraction;

            totalProfit += effProfit;
            totalWeight += effWeight;
            remainingCapacity -= effWeight;

            selected.add(OptimizationResult.SelectedPackageDTO.builder()
                    .id(pkg.getId())
                    .name(pkg.getName())
                    .weight(pkg.getWeight())
                    .profit(pkg.getProfit())
                    .fraction(Math.round(fraction * 10000.0) / 10000.0)
                    .effectiveWeight(Math.round(effWeight * 100.0) / 100.0)
                    .effectiveProfit(Math.round(effProfit * 100.0) / 100.0)
                    .priority(pkg.getPriority().name())
                    .category(pkg.getCategory())
                    .build());
        }

        double efficiency = (maxCapacity > 0) ? (totalWeight / maxCapacity) * 100.0 : 0.0;
        long execTime = System.currentTimeMillis() - startTime;

        return OptimizationResult.builder()
                .algorithm("FRACTIONAL")
                .algorithmDescription("Greedy Fractional Knapsack — O(n log n)")
                .maxCapacity(maxCapacity)
                .totalProfit(Math.round(totalProfit * 100.0) / 100.0)
                .totalWeight(Math.round(totalWeight * 100.0) / 100.0)
                .unusedCapacity(Math.round((maxCapacity - totalWeight) * 100.0) / 100.0)
                .efficiency(Math.round(efficiency * 100.0) / 100.0)
                .selectedCount(selected.size())
                .executionTimeMs(execTime)
                .selectedPackages(selected)
                .build();
    }
}
