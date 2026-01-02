package com.example.habittracker.motivation.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Quote Entity for storing motivational quotes
 */
@Entity
@Table(name = "quotes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Quote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String text;

    @Column(nullable = false)
    private String author;

    @Column(nullable = false)
    private String category; // BHAGAVAD_GITA, KAIZEN, IKIGAI, SHOSHIN

}

