package com.example.habittracker.habit.service;

import com.example.habittracker.exception.ResourceNotFoundException;
import com.example.habittracker.habit.dto.HabitDTO;
import com.example.habittracker.habit.model.Habit;
import com.example.habittracker.habit.repository.HabitRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Service class for Habit management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class HabitService {

    private final HabitRepository habitRepository;

    /**
     * Get all habits
     */
    public List<Habit> getAllHabits() {
        log.debug("Fetching all habits");
        return habitRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Get all active habits
     */
    public List<Habit> getActiveHabits() {
        log.debug("Fetching active habits");
        return habitRepository.findByActiveTrue();
    }

    /**
     * Get habit by ID
     */
    public Habit getHabitById(Long id) {
        log.debug("Fetching habit with id: {}", id);
        return habitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + id));
    }

    /**
     * Create a new habit
     */
    @Transactional
    public Habit createHabit(HabitDTO habitDTO) {
        log.info("Creating new habit: {}", habitDTO.getName());

        Habit habit = new Habit();
        habit.setName(habitDTO.getName());
        habit.setDescription(habitDTO.getDescription());
        habit.setStartDate(habitDTO.getStartDate());
        habit.setFrequency(habitDTO.getFrequency());
        habit.setActive(habitDTO.getActive() != null ? habitDTO.getActive() : true);
        habit.setCreatedAt(LocalDate.now());

        return habitRepository.save(habit);
    }

    /**
     * Update an existing habit
     */
    @Transactional
    public Habit updateHabit(Long id, HabitDTO habitDTO) {
        log.info("Updating habit with id: {}", id);

        Habit habit = getHabitById(id);
        habit.setName(habitDTO.getName());
        habit.setDescription(habitDTO.getDescription());
        habit.setStartDate(habitDTO.getStartDate());
        habit.setFrequency(habitDTO.getFrequency());

        if (habitDTO.getActive() != null) {
            habit.setActive(habitDTO.getActive());
        }

        return habitRepository.save(habit);
    }

    /**
     * Delete a habit
     */
    @Transactional
    public void deleteHabit(Long id) {
        log.info("Deleting habit with id: {}", id);

        Habit habit = getHabitById(id);
        habitRepository.delete(habit);
    }

    /**
     * Toggle habit active status
     */
    @Transactional
    public Habit toggleHabitStatus(Long id) {
        log.info("Toggling status for habit with id: {}", id);

        Habit habit = getHabitById(id);
        habit.setActive(!habit.getActive());
        return habitRepository.save(habit);
    }

}

