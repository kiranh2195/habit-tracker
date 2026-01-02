package com.example.habittracker.tracking.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * HabitTracking Entity for storing daily habit completion status
 */
@Entity
@Table(name = "habit_tracking",
       uniqueConstraints = @UniqueConstraint(columnNames = {"habit_id", "date"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitTracking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Habit ID is required")
    @Column(name = "habit_id", nullable = false)
    private Long habitId;

    @NotNull(message = "Date is required")
    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private Boolean completed = false;

}

