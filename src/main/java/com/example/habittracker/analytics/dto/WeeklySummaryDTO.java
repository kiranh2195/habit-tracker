package com.example.habittracker.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Map;

/**
 * DTO for weekly analytics summary
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WeeklySummaryDTO {

    private LocalDate weekStartDate;
    private LocalDate weekEndDate;
    private Integer totalHabits;
    private Integer completedCount;
    private Double completionPercentage;
    private Map<String, Integer> habitCompletionMap; // habitName -> completionCount

}

