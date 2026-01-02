package com.example.habittracker.motivation.controller;

import com.example.habittracker.motivation.model.Quote;
import com.example.habittracker.motivation.service.QuoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST Controller for Motivational Quotes
 */
@RestController
@RequestMapping("/api/quotes")
@RequiredArgsConstructor
@Tag(name = "Quotes", description = "Motivational quotes APIs")
public class QuoteController {

    private final QuoteService quoteService;

    @GetMapping("/random")
    @Operation(summary = "Get a random motivational quote")
    public ResponseEntity<Quote> getRandomQuote() {
        return ResponseEntity.ok(quoteService.getRandomQuote());
    }

    @GetMapping
    @Operation(summary = "Get all quotes")
    public ResponseEntity<List<Quote>> getAllQuotes() {
        return ResponseEntity.ok(quoteService.getAllQuotes());
    }

}

