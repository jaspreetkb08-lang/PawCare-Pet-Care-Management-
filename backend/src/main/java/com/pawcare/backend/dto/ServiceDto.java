package com.pawcare.backend.dto;

import java.math.BigDecimal;

public record ServiceDto(
        Long id,
        String slug,
        String name,
        String description,
        Integer durationMinutes,
        BigDecimal price
) {
}
