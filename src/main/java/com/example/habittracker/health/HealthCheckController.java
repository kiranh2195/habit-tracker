package com.example.habittracker.health;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Health Check Controller
 * Provides health check endpoints and scheduled health monitoring
 */
@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Health Check", description = "Application health monitoring endpoints")
public class HealthCheckController {

    private final CustomHealthIndicator customHealthIndicator;

    private LocalDateTime lastHealthCheck;
    private String lastHealthStatus;
    private Map<String, Object> lastHealthDetails = new HashMap<>();

    /**
     * Simple health check endpoint
     */
    @GetMapping
    @Operation(summary = "Check application health",
               description = "Returns the current health status of the application")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();

        try {
            Health health = customHealthIndicator.health();

            response.put("status", health.getStatus().getCode());
            response.put("timestamp", LocalDateTime.now());
            response.put("details", health.getDetails());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Health check failed", e);
            response.put("status", "DOWN");
            response.put("error", e.getMessage());
            response.put("timestamp", LocalDateTime.now());

            return ResponseEntity.status(503).body(response);
        }
    }

    /**
     * Detailed health check endpoint
     */
    @GetMapping("/detailed")
    @Operation(summary = "Get detailed health information",
               description = "Returns comprehensive health information including system metrics")
    public ResponseEntity<Map<String, Object>> detailedHealthCheck() {
        Map<String, Object> response = new HashMap<>();

        Health health = customHealthIndicator.health();

        response.put("application", "Habit Tracker");
        response.put("version", "1.0.0");
        response.put("status", health.getStatus().getCode());
        response.put("timestamp", LocalDateTime.now());
        response.put("lastScheduledCheck", lastHealthCheck);
        response.put("lastStatus", lastHealthStatus);
        response.put("details", health.getDetails());
        response.put("systemInfo", getSystemInfo());

        return ResponseEntity.ok(response);
    }

    /**
     * Get last health check status
     */
    @GetMapping("/status")
    @Operation(summary = "Get last health check status",
               description = "Returns the status from the last scheduled health check")
    public ResponseEntity<Map<String, Object>> getLastHealthStatus() {
        Map<String, Object> response = new HashMap<>();

        response.put("lastCheckTime", lastHealthCheck);
        response.put("status", lastHealthStatus != null ? lastHealthStatus : "Not checked yet");
        response.put("nextCheckIn", "2 minutes");
        response.put("details", lastHealthDetails);

        return ResponseEntity.ok(response);
    }

    /**
     * Scheduled health check - runs every 2 minutes
     */
    @Scheduled(fixedRate = 120000) // 120000 ms = 2 minutes
    public void scheduledHealthCheck() {
        try {
            log.info("Running scheduled health check...");

            Health health = customHealthIndicator.health();
            lastHealthCheck = LocalDateTime.now();
            lastHealthStatus = health.getStatus().getCode();
            lastHealthDetails = new HashMap<>(health.getDetails());

            if ("UP".equals(lastHealthStatus)) {
                log.info("✅ Health check PASSED at {}", lastHealthCheck);
                log.info("   Details: {}", lastHealthDetails);
            } else {
                log.warn("⚠️ Health check FAILED at {}", lastHealthCheck);
                log.warn("   Status: {}", lastHealthStatus);
                log.warn("   Details: {}", lastHealthDetails);
            }

        } catch (Exception e) {
            log.error("❌ Scheduled health check failed with exception", e);
            lastHealthCheck = LocalDateTime.now();
            lastHealthStatus = "ERROR";
            lastHealthDetails = Map.of("error", e.getMessage());
        }
    }

    /**
     * Get system information
     */
    private Map<String, Object> getSystemInfo() {
        Map<String, Object> systemInfo = new HashMap<>();

        Runtime runtime = Runtime.getRuntime();

        systemInfo.put("processors", runtime.availableProcessors());
        systemInfo.put("freeMemory", formatBytes(runtime.freeMemory()));
        systemInfo.put("totalMemory", formatBytes(runtime.totalMemory()));
        systemInfo.put("maxMemory", formatBytes(runtime.maxMemory()));
        systemInfo.put("javaVersion", System.getProperty("java.version"));
        systemInfo.put("osName", System.getProperty("os.name"));
        systemInfo.put("osVersion", System.getProperty("os.version"));

        return systemInfo;
    }

    /**
     * Format bytes to human-readable format
     */
    private String formatBytes(long bytes) {
        long mb = bytes / (1024 * 1024);
        return mb + " MB";
    }
}

