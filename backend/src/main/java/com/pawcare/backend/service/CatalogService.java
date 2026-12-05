package com.pawcare.backend.service;

import com.pawcare.backend.dto.ServiceDto;
import com.pawcare.backend.dto.VeterinarianDto;
import com.pawcare.backend.entity.User;
import com.pawcare.backend.entity.UserRole;
import com.pawcare.backend.exception.ResourceNotFoundException;
import com.pawcare.backend.repository.CareServiceRepository;
import com.pawcare.backend.repository.UserRepository;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {

    private final CareServiceRepository careServiceRepository;
    private final UserRepository userRepository;

    public CatalogService(CareServiceRepository careServiceRepository, UserRepository userRepository) {
        this.careServiceRepository = careServiceRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceDto> getActiveServices() {
        return careServiceRepository.findByActiveTrueOrderByIdAsc()
                .stream()
                .map(service -> new ServiceDto(
                        service.getId(),
                        service.getSlug(),
                        service.getName(),
                        service.getDescription(),
                        service.getDurationMinutes(),
                        service.getPrice()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VeterinarianDto> getVeterinarians() {
        return userRepository.findByRoleOrderByIdAsc(UserRole.VET)
                .stream()
                .map(this::toVeterinarianDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public VeterinarianDto getVeterinarianById(Long id) {
        User vet = userRepository.findById(id)
                .filter(user -> user.getRole() == UserRole.VET)
                .orElseThrow(() -> new ResourceNotFoundException("Veterinarian not found with id " + id));
        return toVeterinarianDto(vet);
    }

    private VeterinarianDto toVeterinarianDto(User vet) {
        return new VeterinarianDto(
                vet.getId(),
                vet.getFullName(),
                vet.getCredentials(),
                vet.getSpecialty(),
                vet.getExperience(),
                vet.getAvailability(),
                vet.getBio(),
                buildInitials(vet.getFullName())
        );
    }

    private String buildInitials(String fullName) {
        if (fullName == null || fullName.isBlank()) {
            return "DR";
        }
        return Arrays.stream(fullName.replace("Dr.", "").trim().split("\\s+"))
                .filter(part -> !part.isEmpty())
                .limit(2)
                .map(part -> part.substring(0, 1).toUpperCase())
                .collect(Collectors.joining());
    }
}
