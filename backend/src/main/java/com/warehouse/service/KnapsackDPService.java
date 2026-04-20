package com.warehouse.service;

import com.warehouse.dto.OptimizationResult;
import com.warehouse.model.WarehousePackage;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class KnapsackDPService {

    private static final int SCALE = 10;         // 1 decimal precision
    private static final int MAX_W = 50_000;     // max scaled capacity

    public OptimizationResult solve(List<WarehousePackage> packages, double maxCapacity) {
        long startTime = System.currentTimeMillis();

        int n = packages.size();
        int W = Math.min((int) Math.round(maxCapacity * SCALE), MAX_W);

        // dp[i][w] = max profit using first i items with weight limit w
        double[][] dp = new double[n + 1][W + 1];

        for (int i = 1; i <= n; i++) {
            WarehousePackage pkg = packages.get(i - 1);
            int wi = (int) Math.round(pkg.getWeight() * SCALE);
            double pi = pkg.getProfit();

            for (int w = 0; w <= W; w++) {
                dp[i][w] = dp[i - 1][w]; // exclude item i
                if (wi <= w) {
                    dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - wi] + pi);
                }
            }
        }
        
        List<OptimizationResult.SelectedPackageDTO> selected = new ArrayList<>();
        double totalWeight = 0.0;
        double totalProfit = 0.0;
        int w = W;

        for (int i = n; i >= 1; i--) {
            if (dp[i][w] != dp[i - 1][w]) {
                WarehousePackage pkg = packages.get(i - 1);
                int wi = (int) Math.round(pkg.getWeight() * SCALE);

                totalWeight += pkg.getWeight();
                totalProfit += pkg.getProfit();
                w -= wi;

                selected.add(OptimizationResult.SelectedPackageDTO.builder()
                        .id(pkg.getId())
                        .name(pkg.getName())
                        .weight(pkg.getWeight())
                        .profit(pkg.getProfit())
                        .fraction(1.0)
                        .effectiveWeight(pkg.getWeight())
                        .effectiveProfit(pkg.getProfit())
                        .priority(pkg.getPriority().name())
                        .category(pkg.getCategory())
                        .build());
            }
        }

        Collections.reverse(selected);
        double efficiency = (maxCapacity > 0) ? (totalWeight / maxCapacity) * 100.0 : 0.0;
        long execTime = System.currentTimeMillis() - startTime;

        return OptimizationResult.builder()
                .algorithm("DP_01")
                .algorithmDescription("0/1 Knapsack — Dynamic Programming O(n×W)")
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
