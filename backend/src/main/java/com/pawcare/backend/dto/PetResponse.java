package com.pawcare.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record PetResponse(
        Long id,
        Long ownerId,
        String ownerName,
        String name,
        String species,
        String breed,
        Integer ageYears,
        BigDecimal weightKg,
        String medicalNotes,
        Instant createdAt
) {
}
