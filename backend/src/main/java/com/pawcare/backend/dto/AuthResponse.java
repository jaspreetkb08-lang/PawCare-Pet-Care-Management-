package com.pawcare.backend.dto;

public record AuthResponse(
        String token,
        UserSummary user
) {
}
