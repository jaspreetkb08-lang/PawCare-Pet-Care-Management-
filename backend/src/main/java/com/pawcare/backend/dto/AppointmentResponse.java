package com.pawcare.backend.dto;

import com.pawcare.backend.entity.AppointmentStatus;
import java.time.Instant;
import java.time.LocalDateTime;

public record AppointmentResponse(
        Long id,
        Long petId,
        String petName,
        Long serviceId,
        String serviceName,
        Long vetId,
        String vetName,
        LocalDateTime appointmentDate,
        AppointmentStatus status,
        String notes,
        Instant createdAt
) {
}
