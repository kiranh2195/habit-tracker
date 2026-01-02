package com.example.habittracker.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Map;

/**
 * DTO for monthly analytics summary
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonthlySummaryDTO {

    private Integer year;
    private Integer month;
    private Integer totalHabits;
    private Integer completedCount;
    private Double completionPercentage;
    private Map<LocalDate, Double> dailyCompletionMap; // date -> completion percentage

}

