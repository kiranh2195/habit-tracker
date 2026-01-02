package com.example.habittracker.tracking.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * DTO for habit tracking requests
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TrackingDTO {

    private Long id;

    @NotNull(message = "Habit ID is required")
    private Long habitId;

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotNull(message = "Completion status is required")
    private Boolean completed;

}

