package com.example.habittracker.motivation.repository;

import com.example.habittracker.motivation.model.Quote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for Quote entity
 */
@Repository
public interface QuoteRepository extends JpaRepository<Quote, Long> {

    /**
     * Get a random quote from the database
     */
    @Query(value = "SELECT * FROM quotes ORDER BY RAND() LIMIT 1", nativeQuery = true)
    Optional<Quote> findRandomQuote();

}

