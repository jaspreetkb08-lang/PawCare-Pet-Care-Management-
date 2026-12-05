package com.pawcare.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull(message = "Pet selection is required")
        Long petId,

        @NotNull(message = "Service selection is required")
        Long serviceId,

        @NotNull(message = "Veterinarian selection is required")
        Long vetId,

        @NotNull(message = "Appointment date and time is required")
        LocalDateTime appointmentDate,

        @Size(max = 500, message = "Notes must be at most 500 characters")
        String notes
) {
}
