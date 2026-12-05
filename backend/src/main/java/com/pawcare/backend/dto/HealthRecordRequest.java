package com.pawcare.backend.dto;

import com.pawcare.backend.entity.RecordType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record HealthRecordRequest(
        @NotNull(message = "Pet selection is required")
        Long petId,

        Long vetId,

        @NotNull(message = "Record type is required")
        RecordType recordType,

        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be at most 150 characters")
        String title,

        @NotBlank(message = "Description is required")
        @Size(max = 600, message = "Description must be at most 600 characters")
        String description,

        @NotNull(message = "Record date is required")
        LocalDate recordDate,

        LocalDate nextDueDate
) {
}
