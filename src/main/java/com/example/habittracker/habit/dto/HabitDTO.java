package com.example.habittracker.habit.dto;

import com.example.habittracker.habit.model.HabitFrequency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * DTO for creating or updating a habit
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitDTO {

    private Long id;

    @NotBlank(message = "Habit name is required")
    private String name;

    private String description;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "Frequency is required")
    private HabitFrequency frequency;

    private Boolean active;

}

