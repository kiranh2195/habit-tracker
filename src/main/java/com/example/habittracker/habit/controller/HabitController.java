package com.example.habittracker.habit.controller;

import com.example.habittracker.habit.dto.HabitDTO;
import com.example.habittracker.habit.model.Habit;
import com.example.habittracker.habit.service.HabitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for Habit management
 */
@RestController
@RequestMapping("/api/habits")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Habits", description = "Habit management APIs")
public class HabitController {

    private final HabitService habitService;

    @GetMapping
    @Operation(summary = "Get all habits")
    public ResponseEntity<List<Habit>> getAllHabits() {
        return ResponseEntity.ok(habitService.getAllHabits());
    }

    @GetMapping("/active")
    @Operation(summary = "Get all active habits")
    public ResponseEntity<List<Habit>> getActiveHabits() {
        return ResponseEntity.ok(habitService.getActiveHabits());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get habit by ID")
    public ResponseEntity<Habit> getHabitById(@PathVariable Long id) {
        return ResponseEntity.ok(habitService.getHabitById(id));
    }

    @PostMapping("/add")
    @Operation(summary = "Create a new habit")
    public ResponseEntity<Habit> createHabit(@Valid @RequestBody HabitDTO habitDTO) {
        log.info("Received POST request to create habit: {}", habitDTO);
        try {
            Habit created = habitService.createHabit(habitDTO);
            log.info("Successfully created habit with id: {}", created.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            log.error("Error creating habit", e);
            throw e;
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing habit")
    public ResponseEntity<Habit> updateHabit(@PathVariable Long id,
                                              @Valid @RequestBody HabitDTO habitDTO) {
        return ResponseEntity.ok(habitService.updateHabit(id, habitDTO));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a habit")
    public ResponseEntity<Void> deleteHabit(@PathVariable Long id) {
        habitService.deleteHabit(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/toggle")
    @Operation(summary = "Toggle habit active status")
    public ResponseEntity<Habit> toggleHabitStatus(@PathVariable Long id) {
        return ResponseEntity.ok(habitService.toggleHabitStatus(id));
    }

}

