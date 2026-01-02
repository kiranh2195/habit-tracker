package com.example.habittracker.tracking.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * DTO for daily habit tracking view
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyHabitDTO {

    private Long habitId;
    private String habitName;
    private String description;
    private LocalDate date;
    private Boolean completed;
    private Long trackingId;

}

