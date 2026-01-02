package com.example.habittracker.motivation.service;

import com.example.habittracker.motivation.model.Quote;
import com.example.habittracker.motivation.repository.QuoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.security.SecureRandom;

/**
 * Service class for Motivational Quotes
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class QuoteService {

    private final QuoteRepository quoteRepository;
    private final SecureRandom random = new SecureRandom();

    // Thread-safe queue to track last 5 quotes shown
    private final ConcurrentLinkedQueue<Integer> recentQuoteIndices = new ConcurrentLinkedQueue<>();
    private static final int HISTORY_SIZE = 5;

    // Hardcoded quotes - Japanese quotes on good life and consistency + Bhagavad Gita quotes
    private static final List<Quote> HARDCODED_QUOTES = new ArrayList<>();

    static {
        // Japanese Quotes on Good Life and Consistency (7 quotes)
        Quote q1 = new Quote();
        q1.setText("Fall seven times, stand up eight.");
        q1.setAuthor("Japanese Proverb");
        q1.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q1);

        Quote q2 = new Quote();
        q2.setText("Vision without action is a daydream. Action without vision is a nightmare.");
        q2.setAuthor("Japanese Proverb");
        q2.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q2);

        Quote q3 = new Quote();
        q3.setText("A journey of a thousand miles begins with a single step.");
        q3.setAuthor("Japanese Wisdom");
        q3.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q3);

        Quote q4 = new Quote();
        q4.setText("Continuity is the father of success.");
        q4.setAuthor("Japanese Proverb");
        q4.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q4);

        Quote q5 = new Quote();
        q5.setText("Even dust, when piled up, can become a mountain.");
        q5.setAuthor("Japanese Proverb");
        q5.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q5);

        Quote q6 = new Quote();
        q6.setText("Patience is the key to paradise, but you must also turn the key.");
        q6.setAuthor("Japanese Wisdom");
        q6.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q6);

        Quote q7 = new Quote();
        q7.setText("Little by little, one travels far.");
        q7.setAuthor("Japanese Proverb");
        q7.setCategory("KAIZEN");
        HARDCODED_QUOTES.add(q7);

        // Bhagavad Gita Quotes (5 quotes)
        Quote q8 = new Quote();
        q8.setText("You have the right to work, but never to the fruit of work.");
        q8.setAuthor("Bhagavad Gita");
        q8.setCategory("BHAGAVAD_GITA");
        HARDCODED_QUOTES.add(q8);

        Quote q9 = new Quote();
        q9.setText("The mind is restless and difficult to restrain, but it is subdued by practice.");
        q9.setAuthor("Bhagavad Gita");
        q9.setCategory("BHAGAVAD_GITA");
        HARDCODED_QUOTES.add(q9);

        Quote q10 = new Quote();
        q10.setText("A person can rise through the efforts of his own mind; or draw himself down, in the same manner.");
        q10.setAuthor("Bhagavad Gita");
        q10.setCategory("BHAGAVAD_GITA");
        HARDCODED_QUOTES.add(q10);

        Quote q11 = new Quote();
        q11.setText("Set thy heart upon thy work, but never on its reward.");
        q11.setAuthor("Bhagavad Gita");
        q11.setCategory("BHAGAVAD_GITA");
        HARDCODED_QUOTES.add(q11);

        Quote q12 = new Quote();
        q12.setText("When meditation is mastered, the mind is unwavering like the flame of a lamp in a windless place.");
        q12.setAuthor("Bhagavad Gita");
        q12.setCategory("BHAGAVAD_GITA");
        HARDCODED_QUOTES.add(q12);
    }

    /**
     * Get a random quote (ensures different quote each time)
     */
    public Quote getRandomQuote() {
        log.debug("Fetching random quote from hardcoded list");

        if (HARDCODED_QUOTES.isEmpty()) {
            // Fallback (should never happen)
            Quote defaultQuote = new Quote();
            defaultQuote.setText("The journey of a thousand miles begins with a single step.");
            defaultQuote.setAuthor("Lao Tzu");
            defaultQuote.setCategory("KAIZEN");
            return defaultQuote;
        }

        // Create list of available indices (not recently shown)
        List<Integer> availableIndices = new ArrayList<>();
        for (int i = 0; i < HARDCODED_QUOTES.size(); i++) {
            if (!recentQuoteIndices.contains(i)) {
                availableIndices.add(i);
            }
        }

        // If we've shown all quotes, clear history except the last one
        if (availableIndices.isEmpty()) {
            log.debug("All quotes have been shown, resetting history");
            Integer lastIndex = recentQuoteIndices.poll();
            recentQuoteIndices.clear();
            if (lastIndex != null) {
                recentQuoteIndices.offer(lastIndex);
            }

            // Rebuild available indices
            for (int i = 0; i < HARDCODED_QUOTES.size(); i++) {
                if (!recentQuoteIndices.contains(i)) {
                    availableIndices.add(i);
                }
            }

            // If still empty (only 1 quote), use all
            if (availableIndices.isEmpty()) {
                for (int i = 0; i < HARDCODED_QUOTES.size(); i++) {
                    availableIndices.add(i);
                }
            }
        }

        // Shuffle and pick a random index
        Collections.shuffle(availableIndices, random);
        int selectedIndex = availableIndices.get(0);
        Quote selectedQuote = HARDCODED_QUOTES.get(selectedIndex);

        // Add to recent history
        recentQuoteIndices.offer(selectedIndex);

        // Maintain history size
        while (recentQuoteIndices.size() > HISTORY_SIZE) {
            recentQuoteIndices.poll();
        }

        log.debug("Selected quote index {}: '{}' by {}",
            selectedIndex,
            selectedQuote.getText().substring(0, Math.min(50, selectedQuote.getText().length())) + "...",
            selectedQuote.getAuthor());
        log.debug("Recent quote indices: {}", recentQuoteIndices);

        return selectedQuote;
    }

    /**
     * Get all quotes
     */
    public List<Quote> getAllQuotes() {
        return new ArrayList<>(HARDCODED_QUOTES);
    }

}

