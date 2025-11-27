package com.pawbridge.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "pets")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Pet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private Integer age;

    private String breed;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String category; // Dog, Cat, etc.

    private String imageUrl;

    private String contactPhone;

    private String contactEmail;

    @Enumerated(EnumType.STRING)
    private PetStatus status = PetStatus.AVAILABLE;
}
