package com.pawcare.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record PetRequest(
        @NotBlank(message = "Pet name is required")
        @Size(max = 100, message = "Pet name must be at most 100 characters")
        String name,

        @NotBlank(message = "Species is required")
        @Size(max = 60, message = "Species must be at most 60 characters")
        String species,

        @Size(max = 100, message = "Breed must be at most 100 characters")
        String breed,

        @Min(value = 0, message = "Age cannot be negative")
        @Max(value = 60, message = "Age must be realistic (0–60 years)")
        Integer ageYears,

        @DecimalMin(value = "0.1", message = "Weight must be at least 0.1 kg")
        @DecimalMax(value = "999.99", message = "Weight must be at most 999.99 kg")
        @Digits(integer = 3, fraction = 2, message = "Weight must have at most 3 integer digits and 2 decimal places")
        BigDecimal weightKg,

        @Size(max = 500, message = "Medical notes must be at most 500 characters")
        String medicalNotes
) {
}
