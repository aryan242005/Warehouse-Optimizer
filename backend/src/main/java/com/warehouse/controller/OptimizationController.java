package com.warehouse.controller;

import com.warehouse.dto.*;
import com.warehouse.model.OptimizationRun;
import com.warehouse.service.OptimizationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/optimize")
@RequiredArgsConstructor
public class OptimizationController {

    private final OptimizationService optimizationService;

    /**
     * Run a single algorithm.
     * Body: { "maxCapacity": 100.0, "algorithm": "FRACTIONAL" | "DP_01" | "BRANCH_AND_BOUND" }
     */
    @PostMapping
    public ResponseEntity<OptimizationResult> optimize(@RequestBody OptimizationRequest request) {
        return ResponseEntity.ok(optimizationService.optimize(request));
    }

    /**
     * Run all 3 algorithms and return a comparison.
     * Body: { "maxCapacity": 100.0 }
     */
    @PostMapping("/compare")
    public ResponseEntity<ComparisonResult> compareAll(@RequestBody Map<String, Double> body) {
        double capacity = body.getOrDefault("maxCapacity", 100.0);
        return ResponseEntity.ok(optimizationService.compareAll(capacity));
    }

    /**
     * Return last 10 optimization run history records.
     */
    @GetMapping("/history")
    public ResponseEntity<List<OptimizationRun>> getHistory() {
        return ResponseEntity.ok(optimizationService.getHistory());
    }
}
