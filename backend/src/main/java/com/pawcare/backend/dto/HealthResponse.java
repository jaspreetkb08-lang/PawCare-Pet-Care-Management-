package com.pawcare.backend.dto;

import java.time.Instant;

public record HealthResponse(
        String status,
        String service,
        String databaseStatus,
        Instant timestamp
) {
}
