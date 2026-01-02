package com.example.habittracker.tracking.controller;

import com.example.habittracker.tracking.dto.DailyHabitDTO;
import com.example.habittracker.tracking.dto.TrackingDTO;
import com.example.habittracker.tracking.model.HabitTracking;
import com.example.habittracker.tracking.service.TrackingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * REST Controller for Habit Tracking
 */
@RestController
@RequestMapping("/api/tracking")
@RequiredArgsConstructor
@Tag(name = "Tracking", description = "Habit tracking APIs")
public class TrackingController {

    private final TrackingService trackingService;

    @GetMapping("/daily")
    @Operation(summary = "Get daily habits for a specific date")
    public ResponseEntity<List<DailyHabitDTO>> getDailyHabits(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(trackingService.getDailyHabits(targetDate));
    }

    @PostMapping("/toggle")
    @Operation(summary = "Toggle habit completion for a specific date")
    public ResponseEntity<HabitTracking> toggleCompletion(
            @RequestParam Long habitId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(trackingService.toggleHabitCompletion(habitId, date));
    }

    @PostMapping
    @Operation(summary = "Update habit tracking")
    public ResponseEntity<HabitTracking> updateTracking(@Valid @RequestBody TrackingDTO trackingDTO) {
        return ResponseEntity.ok(trackingService.updateTracking(trackingDTO));
    }

    @GetMapping("/habit/{habitId}")
    @Operation(summary = "Get tracking history for a habit")
    public ResponseEntity<List<HabitTracking>> getHabitHistory(@PathVariable Long habitId) {
        return ResponseEntity.ok(trackingService.getHabitTrackingHistory(habitId));
    }

    @GetMapping("/range")
    @Operation(summary = "Get tracking records for a date range")
    public ResponseEntity<List<HabitTracking>> getTrackingByRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(trackingService.getTrackingByDateRange(startDate, endDate));
    }

    @GetMapping("/month/{yearMonth}")
    @Operation(summary = "Get all tracking records for a specific month (format: YYYY-MM)")
    public ResponseEntity<List<HabitTracking>> getMonthTracking(@PathVariable String yearMonth) {
        String[] parts = yearMonth.split("-");
        int year = Integer.parseInt(parts[0]);
        int month = Integer.parseInt(parts[1]);
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        return ResponseEntity.ok(trackingService.getTrackingByDateRange(startDate, endDate));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a tracking record")
    public ResponseEntity<Void> deleteTracking(@PathVariable Long id) {
        trackingService.deleteTracking(id);
        return ResponseEntity.noContent().build();
    }

}

