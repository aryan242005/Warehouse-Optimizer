package com.warehouse.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "optimization_runs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OptimizationRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "max_capacity", nullable = false)
    private Double maxCapacity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Algorithm algorithm;

    @Column(name = "total_profit")
    private Double totalProfit;

    @Column(name = "total_weight")
    private Double totalWeight;

    @Column(name = "efficiency")
    private Double efficiency;

    @Column(name = "package_count")
    private Integer packageCount;

    @Column(name = "run_at")
    private LocalDateTime runAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "run_package_ids", joinColumns = @JoinColumn(name = "run_id"))
    @Column(name = "package_id")
    private List<Long> selectedPackageIds;

    @PrePersist
    public void prePersist() {
        if (runAt == null) runAt = LocalDateTime.now();
    }

    public enum Algorithm {
        FRACTIONAL, DP_01, BRANCH_AND_BOUND
    }
}
