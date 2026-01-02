package com.example.habittracker.health;

import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;

/**
 * Custom Health Indicator for Application Health Checks
 */
@Component
public class CustomHealthIndicator implements HealthIndicator {

    @Override
    public Health health() {
        try {
            // Check application health
            boolean isHealthy = checkApplicationHealth();

            if (isHealthy) {
                return Health.up()
                    .withDetail("status", "Application is running normally")
                    .withDetail("timestamp", System.currentTimeMillis())
                    .withDetail("memory", getMemoryInfo())
                    .withDetail("uptime", getUptime())
                    .build();
            } else {
                return Health.down()
                    .withDetail("status", "Application is experiencing issues")
                    .withDetail("timestamp", System.currentTimeMillis())
                    .build();
            }
        } catch (Exception e) {
            return Health.down()
                .withDetail("error", e.getMessage())
                .withDetail("timestamp", System.currentTimeMillis())
                .build();
        }
    }

    private boolean checkApplicationHealth() {
        // Check memory usage
        MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
        MemoryUsage heapMemory = memoryBean.getHeapMemoryUsage();

        long maxMemory = heapMemory.getMax();
        long usedMemory = heapMemory.getUsed();

        // If using more than 90% memory, consider unhealthy
        double memoryUsagePercent = (double) usedMemory / maxMemory * 100;

        return memoryUsagePercent < 90;
    }

    private String getMemoryInfo() {
        MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
        MemoryUsage heapMemory = memoryBean.getHeapMemoryUsage();

        long usedMB = heapMemory.getUsed() / (1024 * 1024);
        long maxMB = heapMemory.getMax() / (1024 * 1024);
        double usagePercent = (double) heapMemory.getUsed() / heapMemory.getMax() * 100;

        return String.format("Used: %dMB / Max: %dMB (%.2f%%)", usedMB, maxMB, usagePercent);
    }

    private String getUptime() {
        long uptimeMillis = ManagementFactory.getRuntimeMXBean().getUptime();
        long uptimeSeconds = uptimeMillis / 1000;
        long hours = uptimeSeconds / 3600;
        long minutes = (uptimeSeconds % 3600) / 60;
        long seconds = uptimeSeconds % 60;

        return String.format("%dh %dm %ds", hours, minutes, seconds);
    }
}

