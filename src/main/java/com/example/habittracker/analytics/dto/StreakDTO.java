package com.example.habittracker.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for habit streak information
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StreakDTO {

    private Long habitId;
    private String habitName;
    private Integer currentStreak;
    private Integer longestStreak;

}

