package com.warehouse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class WarehouseApplication {
    public static void main(String[] args) {
        SpringApplication.run(WarehouseApplication.class, args);
        System.out.println("\n====================================================");
        System.out.println("  Warehouse Package Loading Optimizer — STARTED");
        System.out.println("  Backend running at: http://localhost:8080");
        System.out.println("  API Base:           http://localhost:8080/api");
        System.out.println("====================================================\n");
    }
}
