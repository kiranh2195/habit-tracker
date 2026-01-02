package com.example.habittracker.analytics.controller;

import com.example.habittracker.analytics.dto.*;
import com.example.habittracker.analytics.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * REST Controller for Analytics and Reports
 */
@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics", description = "Analytics and reporting APIs")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/streaks")
    @Operation(summary = "Get habit streaks")
    public ResponseEntity<List<StreakDTO>> getStreaks() {
        return ResponseEntity.ok(analyticsService.calculateStreaks());
    }

    @GetMapping("/weekly")
    @Operation(summary = "Get weekly summary")
    public ResponseEntity<WeeklySummaryDTO> getWeeklySummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(analyticsService.getWeeklySummary(targetDate));
    }

    @GetMapping("/monthly")
    @Operation(summary = "Get monthly summary")
    public ResponseEntity<MonthlySummaryDTO> getMonthlySummary(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        LocalDate now = LocalDate.now();
        int targetYear = year != null ? year : now.getYear();
        int targetMonth = month != null ? month : now.getMonthValue();
        return ResponseEntity.ok(analyticsService.getMonthlySummary(targetYear, targetMonth));
    }

    @GetMapping("/yearly")
    @Operation(summary = "Get yearly summary")
    public ResponseEntity<YearlySummaryDTO> getYearlySummary(
            @RequestParam(required = false) Integer year) {
        int targetYear = year != null ? year : LocalDate.now().getYear();
        return ResponseEntity.ok(analyticsService.getYearlySummary(targetYear));
    }

}

