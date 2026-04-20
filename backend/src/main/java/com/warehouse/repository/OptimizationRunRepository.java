package com.warehouse.repository;

import com.warehouse.model.OptimizationRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OptimizationRunRepository extends JpaRepository<OptimizationRun, Long> {
    List<OptimizationRun> findTop10ByOrderByRunAtDesc();
    List<OptimizationRun> findByAlgorithm(OptimizationRun.Algorithm algorithm);
}
