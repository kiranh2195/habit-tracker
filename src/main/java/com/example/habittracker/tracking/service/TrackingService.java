package com.example.habittracker.tracking.service;

import com.example.habittracker.exception.ResourceNotFoundException;
import com.example.habittracker.habit.model.Habit;
import com.example.habittracker.habit.repository.HabitRepository;
import com.example.habittracker.tracking.dto.DailyHabitDTO;
import com.example.habittracker.tracking.dto.TrackingDTO;
import com.example.habittracker.tracking.model.HabitTracking;
import com.example.habittracker.tracking.repository.HabitTrackingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Service class for Habit Tracking operations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TrackingService {

    private final HabitTrackingRepository trackingRepository;
    private final HabitRepository habitRepository;

    /**
     * Get daily habits for a specific date
     */
    public List<DailyHabitDTO> getDailyHabits(LocalDate date) {
        log.debug("Fetching daily habits for date: {}", date);

        List<Habit> activeHabits = habitRepository.findByActiveTrue();
        List<HabitTracking> trackings = trackingRepository.findByDate(date);
        List<DailyHabitDTO> dailyHabits = new ArrayList<>();

        for (Habit habit : activeHabits) {
            DailyHabitDTO dto = new DailyHabitDTO();
            dto.setHabitId(habit.getId());
            dto.setHabitName(habit.getName());
            dto.setDescription(habit.getDescription());
            dto.setDate(date);

            // Check if tracking exists for this habit on this date
            Optional<HabitTracking> tracking = trackings.stream()
                    .filter(t -> t.getHabitId().equals(habit.getId()))
                    .findFirst();

            if (tracking.isPresent()) {
                dto.setCompleted(tracking.get().getCompleted());
                dto.setTrackingId(tracking.get().getId());
            } else {
                dto.setCompleted(false);
                dto.setTrackingId(null);
            }

            dailyHabits.add(dto);
        }

        return dailyHabits;
    }

    /**
     * Toggle habit completion for a specific date
     */
    @Transactional
    public HabitTracking toggleHabitCompletion(Long habitId, LocalDate date) {
        log.info("Toggling habit completion for habitId: {} on date: {}", habitId, date);

        // Verify habit exists
        habitRepository.findById(habitId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));

        // Check if tracking record exists
        Optional<HabitTracking> existingTracking = trackingRepository.findByHabitIdAndDate(habitId, date);

        if (existingTracking.isPresent()) {
            // Toggle existing record
            HabitTracking tracking = existingTracking.get();
            tracking.setCompleted(!tracking.getCompleted());
            return trackingRepository.save(tracking);
        } else {
            // Create new tracking record with completed = true
            HabitTracking tracking = new HabitTracking();
            tracking.setHabitId(habitId);
            tracking.setDate(date);
            tracking.setCompleted(true);
            return trackingRepository.save(tracking);
        }
    }

    /**
     * Update habit tracking
     */
    @Transactional
    public HabitTracking updateTracking(TrackingDTO trackingDTO) {
        log.info("Updating tracking for habitId: {} on date: {}",
                trackingDTO.getHabitId(), trackingDTO.getDate());

        // Verify habit exists
        habitRepository.findById(trackingDTO.getHabitId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Habit not found with id: " + trackingDTO.getHabitId()));

        Optional<HabitTracking> existingTracking = trackingRepository
                .findByHabitIdAndDate(trackingDTO.getHabitId(), trackingDTO.getDate());

        HabitTracking tracking;
        if (existingTracking.isPresent()) {
            tracking = existingTracking.get();
            tracking.setCompleted(trackingDTO.getCompleted());
        } else {
            tracking = new HabitTracking();
            tracking.setHabitId(trackingDTO.getHabitId());
            tracking.setDate(trackingDTO.getDate());
            tracking.setCompleted(trackingDTO.getCompleted());
        }

        return trackingRepository.save(tracking);
    }

    /**
     * Get tracking history for a habit
     */
    public List<HabitTracking> getHabitTrackingHistory(Long habitId) {
        log.debug("Fetching tracking history for habitId: {}", habitId);
        return trackingRepository.findByHabitIdOrderByDateDesc(habitId);
    }

    /**
     * Get tracking records for a date range
     */
    public List<HabitTracking> getTrackingByDateRange(LocalDate startDate, LocalDate endDate) {
        log.debug("Fetching tracking records from {} to {}", startDate, endDate);
        return trackingRepository.findByDateBetween(startDate, endDate);
    }

    /**
     * Delete a tracking record
     */
    @Transactional
    public void deleteTracking(Long id) {
        log.info("Deleting tracking record with id: {}", id);
        HabitTracking tracking = trackingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking record not found with id: " + id));
        trackingRepository.delete(tracking);
    }

}

