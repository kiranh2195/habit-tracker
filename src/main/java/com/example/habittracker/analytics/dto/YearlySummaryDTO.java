package com.example.habittracker.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * DTO for yearly analytics summary
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class YearlySummaryDTO {

    private Integer year;
    private Integer totalHabits;
    private Integer completedCount;
    private Double completionPercentage;
    private Map<String, Integer> monthlyCompletionMap; // month -> completionCount
    private Map<String, Double> habitPerformanceMap; // habitName -> completion %

}

