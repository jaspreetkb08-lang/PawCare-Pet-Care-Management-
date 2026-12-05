package com.pawcare.backend.dto;

public record VeterinarianDto(
        Long id,
        String fullName,
        String credentials,
        String specialty,
        String experience,
        String availability,
        String bio,
        String initials
) {
}
