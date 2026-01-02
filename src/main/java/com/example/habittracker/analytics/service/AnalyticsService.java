package com.example.habittracker.analytics.service;

import com.example.habittracker.analytics.dto.*;
import com.example.habittracker.habit.model.Habit;
import com.example.habittracker.habit.repository.HabitRepository;
import com.example.habittracker.tracking.model.HabitTracking;
import com.example.habittracker.tracking.repository.HabitTrackingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service class for Analytics and reporting
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final HabitTrackingRepository trackingRepository;
    private final HabitRepository habitRepository;

    /**
     * Calculate habit streaks
     */
    public List<StreakDTO> calculateStreaks() {
        log.debug("Calculating habit streaks");

        List<Habit> habits = habitRepository.findByActiveTrue();
        List<StreakDTO> streaks = new ArrayList<>();

        for (Habit habit : habits) {
            List<HabitTracking> trackings = trackingRepository
                    .findByHabitIdOrderByDateDesc(habit.getId());

            StreakDTO streak = new StreakDTO();
            streak.setHabitId(habit.getId());
            streak.setHabitName(habit.getName());
            streak.setCurrentStreak(calculateCurrentStreak(trackings));
            streak.setLongestStreak(calculateLongestStreak(trackings));

            streaks.add(streak);
        }

        return streaks;
    }

    /**
     * Get weekly summary
     */
    public WeeklySummaryDTO getWeeklySummary(LocalDate date) {
        log.debug("Generating weekly summary for date: {}", date);

        LocalDate weekStart = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);

        List<HabitTracking> trackings = trackingRepository.findByDateBetween(weekStart, weekEnd);
        List<Habit> activeHabits = habitRepository.findByActiveTrue();

        WeeklySummaryDTO summary = new WeeklySummaryDTO();
        summary.setWeekStartDate(weekStart);
        summary.setWeekEndDate(weekEnd);
        summary.setTotalHabits(activeHabits.size());

        // Calculate completion count
        long completedCount = trackings.stream()
                .filter(HabitTracking::getCompleted)
                .count();
        summary.setCompletedCount((int) completedCount);

        // Calculate completion percentage
        int totalPossibleCompletions = activeHabits.size() * 7; // 7 days
        double percentage = totalPossibleCompletions > 0
                ? (completedCount * 100.0) / totalPossibleCompletions
                : 0.0;
        summary.setCompletionPercentage(Math.round(percentage * 100.0) / 100.0);

        // Habit-wise completion map
        Map<String, Integer> habitCompletionMap = new HashMap<>();
        for (Habit habit : activeHabits) {
            long count = trackings.stream()
                    .filter(t -> t.getHabitId().equals(habit.getId()) && t.getCompleted())
                    .count();
            habitCompletionMap.put(habit.getName(), (int) count);
        }
        summary.setHabitCompletionMap(habitCompletionMap);

        return summary;
    }

    /**
     * Get monthly summary
     */
    public MonthlySummaryDTO getMonthlySummary(int year, int month) {
        log.debug("Generating monthly summary for year: {}, month: {}", year, month);

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate monthStart = yearMonth.atDay(1);
        LocalDate monthEnd = yearMonth.atEndOfMonth();

        List<HabitTracking> trackings = trackingRepository.findByDateBetween(monthStart, monthEnd);
        List<Habit> activeHabits = habitRepository.findByActiveTrue();

        MonthlySummaryDTO summary = new MonthlySummaryDTO();
        summary.setYear(year);
        summary.setMonth(month);
        summary.setTotalHabits(activeHabits.size());

        // Calculate completion count
        long completedCount = trackings.stream()
                .filter(HabitTracking::getCompleted)
                .count();
        summary.setCompletedCount((int) completedCount);

        // Calculate completion percentage
        int daysInMonth = yearMonth.lengthOfMonth();
        int totalPossibleCompletions = activeHabits.size() * daysInMonth;
        double percentage = totalPossibleCompletions > 0
                ? (completedCount * 100.0) / totalPossibleCompletions
                : 0.0;
        summary.setCompletionPercentage(Math.round(percentage * 100.0) / 100.0);

        // Daily completion map
        Map<LocalDate, Double> dailyCompletionMap = new HashMap<>();
        for (LocalDate date = monthStart; !date.isAfter(monthEnd); date = date.plusDays(1)) {
            LocalDate currentDate = date;
            long dayCompleted = trackings.stream()
                    .filter(t -> t.getDate().equals(currentDate) && t.getCompleted())
                    .count();

            double dayPercentage = activeHabits.size() > 0
                    ? (dayCompleted * 100.0) / activeHabits.size()
                    : 0.0;
            dailyCompletionMap.put(date, Math.round(dayPercentage * 100.0) / 100.0);
        }
        summary.setDailyCompletionMap(dailyCompletionMap);

        return summary;
    }

    /**
     * Get yearly summary
     */
    public YearlySummaryDTO getYearlySummary(int year) {
        log.debug("Generating yearly summary for year: {}", year);

        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);

        List<HabitTracking> trackings = trackingRepository.findByDateBetween(yearStart, yearEnd);
        List<Habit> activeHabits = habitRepository.findByActiveTrue();

        YearlySummaryDTO summary = new YearlySummaryDTO();
        summary.setYear(year);
        summary.setTotalHabits(activeHabits.size());

        // Calculate completion count
        long completedCount = trackings.stream()
                .filter(HabitTracking::getCompleted)
                .count();
        summary.setCompletedCount((int) completedCount);

        // Calculate completion percentage
        int daysInYear = yearEnd.getDayOfYear();
        int totalPossibleCompletions = activeHabits.size() * daysInYear;
        double percentage = totalPossibleCompletions > 0
                ? (completedCount * 100.0) / totalPossibleCompletions
                : 0.0;
        summary.setCompletionPercentage(Math.round(percentage * 100.0) / 100.0);

        // Monthly completion map
        Map<String, Integer> monthlyCompletionMap = new LinkedHashMap<>();
        for (int month = 1; month <= 12; month++) {
            int currentMonth = month;
            long monthCompleted = trackings.stream()
                    .filter(t -> t.getDate().getMonthValue() == currentMonth && t.getCompleted())
                    .count();
            String monthName = LocalDate.of(year, month, 1).getMonth().toString();
            monthlyCompletionMap.put(monthName, (int) monthCompleted);
        }
        summary.setMonthlyCompletionMap(monthlyCompletionMap);

        // Habit performance map
        Map<String, Double> habitPerformanceMap = new HashMap<>();
        for (Habit habit : activeHabits) {
            long habitCompleted = trackings.stream()
                    .filter(t -> t.getHabitId().equals(habit.getId()) && t.getCompleted())
                    .count();

            double habitPercentage = daysInYear > 0
                    ? (habitCompleted * 100.0) / daysInYear
                    : 0.0;
            habitPerformanceMap.put(habit.getName(), Math.round(habitPercentage * 100.0) / 100.0);
        }
        summary.setHabitPerformanceMap(habitPerformanceMap);

        return summary;
    }

    /**
     * Calculate current streak for a habit
     */
    private Integer calculateCurrentStreak(List<HabitTracking> trackings) {
        if (trackings.isEmpty()) {
            return 0;
        }

        // Sort by date descending
        List<HabitTracking> sortedTrackings = trackings.stream()
                .sorted(Comparator.comparing(HabitTracking::getDate).reversed())
                .collect(Collectors.toList());

        int streak = 0;
        LocalDate expectedDate = LocalDate.now();

        for (HabitTracking tracking : sortedTrackings) {
            if (tracking.getDate().equals(expectedDate) && tracking.getCompleted()) {
                streak++;
                expectedDate = expectedDate.minusDays(1);
            } else if (tracking.getDate().isBefore(expectedDate)) {
                break;
            }
        }

        return streak;
    }

    /**
     * Calculate longest streak for a habit
     */
    private Integer calculateLongestStreak(List<HabitTracking> trackings) {
        if (trackings.isEmpty()) {
            return 0;
        }

        List<HabitTracking> sortedTrackings = trackings.stream()
                .sorted(Comparator.comparing(HabitTracking::getDate))
                .collect(Collectors.toList());

        int longestStreak = 0;
        int currentStreak = 0;
        LocalDate previousDate = null;

        for (HabitTracking tracking : sortedTrackings) {
            if (tracking.getCompleted()) {
                if (previousDate == null || tracking.getDate().equals(previousDate.plusDays(1))) {
                    currentStreak++;
                    longestStreak = Math.max(longestStreak, currentStreak);
                } else {
                    currentStreak = 1;
                }
                previousDate = tracking.getDate();
            } else {
                currentStreak = 0;
                previousDate = null;
            }
        }

        return longestStreak;
    }

}

