package com.pawcare.backend.dto;

import com.pawcare.backend.entity.UserRole;

public record UserSummary(
        Long id,
        String fullName,
        String email,
        String phone,
        UserRole role
) {
}
