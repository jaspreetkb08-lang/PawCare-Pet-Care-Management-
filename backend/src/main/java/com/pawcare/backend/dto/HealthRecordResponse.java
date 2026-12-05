package com.pawcare.backend.dto;

import com.pawcare.backend.entity.RecordType;
import java.time.Instant;
import java.time.LocalDate;

public record HealthRecordResponse(
        Long id,
        Long petId,
        String petName,
        Long vetId,
        String vetName,
        RecordType recordType,
        String title,
        String description,
        LocalDate recordDate,
        LocalDate nextDueDate,
        Instant createdAt
) {
}
