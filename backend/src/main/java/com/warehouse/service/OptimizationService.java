package com.warehouse.service;

import com.warehouse.dto.*;
import com.warehouse.model.*;
import com.warehouse.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OptimizationService {

    private final PackageRepository packageRepository;
    private final OptimizationRunRepository runRepository;
    private final FractionalKnapsackService fractionalService;
    private final KnapsackDPService dpService;
    private final BranchAndBoundService bnbService;

    @Transactional
    public OptimizationResult optimize(OptimizationRequest request) {
        List<WarehousePackage> packages = packageRepository.findAll();
        if (packages.isEmpty()) {
            throw new IllegalStateException("No packages found in the database.");
        }

        OptimizationResult result;

        switch (request.getAlgorithm()) {
            case FRACTIONAL     -> result = fractionalService.solve(packages, request.getMaxCapacity());
            case DP_01          -> result = dpService.solve(packages, request.getMaxCapacity());
            case BRANCH_AND_BOUND -> result = bnbService.solve(packages, request.getMaxCapacity());
            default             -> throw new IllegalArgumentException("Unknown algorithm: " + request.getAlgorithm());
        }

        // Persist to history
        saveRun(result, request.getAlgorithm());
        return result;
    }

    @Transactional
    public ComparisonResult compareAll(double maxCapacity) {
        List<WarehousePackage> packages = packageRepository.findAll();
        if (packages.isEmpty()) {
            throw new IllegalStateException("No packages found in the database.");
        }

        OptimizationResult fractional = fractionalService.solve(packages, maxCapacity);
        OptimizationResult dp        = dpService.solve(packages, maxCapacity);
        OptimizationResult bnb       = bnbService.solve(packages, maxCapacity);

        saveRun(fractional, OptimizationRun.Algorithm.FRACTIONAL);
        saveRun(dp,         OptimizationRun.Algorithm.DP_01);
        saveRun(bnb,        OptimizationRun.Algorithm.BRANCH_AND_BOUND);

        // Determine best by profit
        String best = "FRACTIONAL";
        double bestProfit = fractional.getTotalProfit();
        if (dp.getTotalProfit() > bestProfit)  { bestProfit = dp.getTotalProfit();  best = "DP_01"; }
        if (bnb.getTotalProfit() > bestProfit) { best = "BRANCH_AND_BOUND"; }

        String summary = String.format(
            "Compared all 3 algorithms on %.2f kg capacity with %d packages. " +
            "DP and B&B yield exact 0/1 optimal; Fractional may exceed by allowing splits.",
            maxCapacity, packages.size()
        );

        return ComparisonResult.builder()
                .fractional(fractional)
                .dp01(dp)
                .branchAndBound(bnb)
                .maxCapacity(maxCapacity)
                .bestAlgorithm(best)
                .summary(summary)
                .build();
    }

    @Transactional(readOnly = true)
    public List<OptimizationRun> getHistory() {
        return runRepository.findTop10ByOrderByRunAtDesc();
    }

    private void saveRun(OptimizationResult result, OptimizationRun.Algorithm algorithm) {
        List<Long> ids = result.getSelectedPackages().stream()
                .map(OptimizationResult.SelectedPackageDTO::getId)
                .collect(Collectors.toList());

        OptimizationRun run = OptimizationRun.builder()
                .maxCapacity(result.getMaxCapacity())
                .algorithm(algorithm)
                .totalProfit(result.getTotalProfit())
                .totalWeight(result.getTotalWeight())
                .efficiency(result.getEfficiency())
                .packageCount(result.getSelectedCount())
                .selectedPackageIds(ids)
                .build();

        runRepository.save(run);
    }
}
