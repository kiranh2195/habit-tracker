package com.example.habittracker.habit.repository;

import com.example.habittracker.habit.model.Habit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository interface for Habit entity
 */
@Repository
public interface HabitRepository extends JpaRepository<Habit, Long> {

    /**
     * Find all active habits
     */
    List<Habit> findByActiveTrue();

    /**
     * Find all habits ordered by creation date
     */
    List<Habit> findAllByOrderByCreatedAtDesc();

}

