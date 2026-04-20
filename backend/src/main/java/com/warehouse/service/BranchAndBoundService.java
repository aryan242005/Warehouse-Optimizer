package com.warehouse.service;

import com.warehouse.dto.OptimizationResult;
import com.warehouse.model.WarehousePackage;
import org.springframework.stereotype.Service;

import java.util.*;
@Service
public class BranchAndBoundService {

    private static class Node implements Comparable<Node> {
        int level;
        double profit;
        double weight;
        double bound;
        boolean[] included;

        Node(int n) {
            included = new boolean[n];
        }

        @Override
        public int compareTo(Node other) {
            return Double.compare(other.bound, this.bound); // max-heap
        }
    }

    public OptimizationResult solve(List<WarehousePackage> packages, double maxCapacity) {
        long startTime = System.currentTimeMillis();

        int n = packages.size();

        // Sort by profit/weight ratio descending (helps with tight bounds)
        List<WarehousePackage> sorted = new ArrayList<>(packages);
        sorted.sort((a, b) -> Double.compare(
                b.getProfit() / b.getWeight(),
                a.getProfit() / a.getWeight()
        ));

        PriorityQueue<Node> pq = new PriorityQueue<>();

        Node root = new Node(n);
        root.level = -1;
        root.profit = 0;
        root.weight = 0;
        root.bound = computeBound(root, n, maxCapacity, sorted);

        pq.add(root);

        double maxProfit = 0;
        boolean[] bestIncluded = new boolean[n];

        while (!pq.isEmpty()) {
            Node u = pq.poll();

            if (u.bound <= maxProfit) continue; // prune
            if (u.level == n - 1) continue;

            // Left child: include item at level+1
            Node left = new Node(n);
            left.level = u.level + 1;
            left.weight = u.weight + sorted.get(left.level).getWeight();
            left.profit = u.profit + sorted.get(left.level).getProfit();
            System.arraycopy(u.included, 0, left.included, 0, n);
            left.included[left.level] = true;

            if (left.weight <= maxCapacity && left.profit > maxProfit) {
                maxProfit = left.profit;
                bestIncluded = Arrays.copyOf(left.included, n);
            }

            left.bound = computeBound(left, n, maxCapacity, sorted);
            if (left.bound > maxProfit) {
                pq.add(left);
            }

            // Right child: exclude item at level+1
            Node right = new Node(n);
            right.level = u.level + 1;
            right.weight = u.weight;
            right.profit = u.profit;
            System.arraycopy(u.included, 0, right.included, 0, n);
            right.included[right.level] = false;

            right.bound = computeBound(right, n, maxCapacity, sorted);
            if (right.bound > maxProfit) {
                pq.add(right);
            }
        }

        // Build result from bestIncluded
        List<OptimizationResult.SelectedPackageDTO> selected = new ArrayList<>();
        double totalWeight = 0.0;
        double totalProfit = 0.0;

        for (int i = 0; i < n; i++) {
            if (bestIncluded[i]) {
                WarehousePackage pkg = sorted.get(i);
                totalWeight += pkg.getWeight();
                totalProfit += pkg.getProfit();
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

        double efficiency = (maxCapacity > 0) ? (totalWeight / maxCapacity) * 100.0 : 0.0;
        long execTime = System.currentTimeMillis() - startTime;

        return OptimizationResult.builder()
                .algorithm("BRANCH_AND_BOUND")
                .algorithmDescription("Branch and Bound — Best-First with Fractional Upper Bound")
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

    private double computeBound(Node u, int n, double W, List<WarehousePackage> items) {
        if (u.weight >= W) return 0;

        double bound = u.profit;
        double remWeight = W - u.weight;

        for (int j = u.level + 1; j < n; j++) {
            WarehousePackage item = items.get(j);
            if (item.getWeight() <= remWeight) {
                remWeight -= item.getWeight();
                bound += item.getProfit();
            } else {
                bound += (remWeight / item.getWeight()) * item.getProfit();
                break;
            }
        }
        return bound;
    }
}
