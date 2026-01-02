package com.example.habittracker.tracking.repository;

import com.example.habittracker.tracking.model.HabitTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for HabitTracking entity
 */
@Repository
public interface HabitTrackingRepository extends JpaRepository<HabitTracking, Long> {

    /**
     * Find tracking record by habit ID and date
     */
    Optional<HabitTracking> findByHabitIdAndDate(Long habitId, LocalDate date);

    /**
     * Find all tracking records for a specific date
     */
    List<HabitTracking> findByDate(LocalDate date);

    /**
     * Find all tracking records for a habit
     */
    List<HabitTracking> findByHabitIdOrderByDateDesc(Long habitId);

    /**
     * Find tracking records for a habit within a date range
     */
    List<HabitTracking> findByHabitIdAndDateBetween(Long habitId, LocalDate startDate, LocalDate endDate);

    /**
     * Find all tracking records within a date range
     */
    List<HabitTracking> findByDateBetween(LocalDate startDate, LocalDate endDate);

    /**
     * Count completed habits for a specific date
     */
    @Query("SELECT COUNT(t) FROM HabitTracking t WHERE t.date = :date AND t.completed = true")
    long countCompletedByDate(@Param("date") LocalDate date);

    /**
     * Count total habits tracked for a specific date
     */
    long countByDate(LocalDate date);

}

