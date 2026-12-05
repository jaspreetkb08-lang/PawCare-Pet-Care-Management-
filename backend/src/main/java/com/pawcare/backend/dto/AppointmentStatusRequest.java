package com.pawcare.backend.dto;

import com.pawcare.backend.entity.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public record AppointmentStatusRequest(
        @NotNull(message = "Appointment status is required")
        AppointmentStatus status
) {
}
