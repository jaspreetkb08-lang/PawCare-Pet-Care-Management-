package com.pawcare.backend.service;

import com.pawcare.backend.dto.HealthRecordRequest;
import com.pawcare.backend.dto.HealthRecordResponse;
import com.pawcare.backend.entity.HealthRecord;
import com.pawcare.backend.entity.Pet;
import com.pawcare.backend.entity.User;
import com.pawcare.backend.entity.UserRole;
import com.pawcare.backend.exception.BadRequestException;
import com.pawcare.backend.exception.ResourceNotFoundException;
import com.pawcare.backend.repository.HealthRecordRepository;
import com.pawcare.backend.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HealthRecordService {

    private final HealthRecordRepository healthRecordRepository;
    private final PetService petService;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    public HealthRecordService(
            HealthRecordRepository healthRecordRepository,
            PetService petService,
            UserRepository userRepository,
            CurrentUserService currentUserService
    ) {
        this.healthRecordRepository = healthRecordRepository;
        this.petService = petService;
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<HealthRecordResponse> listRecords(Long petId) {
        User currentUser = currentUserService.requireCurrentUser();
        List<HealthRecord> records;
        if (petId != null) {
            petService.requireAccessiblePet(petId, currentUser);
            records = healthRecordRepository.findByPetIdOrderByRecordDateDesc(petId);
        } else if (currentUser.getRole() == UserRole.OWNER) {
            records = healthRecordRepository.findByPetOwnerIdOrderByRecordDateDesc(currentUser.getId());
        } else {
            records = healthRecordRepository.findAllByOrderByRecordDateDesc();
        }
        return records.stream().map(this::toResponse).toList();
    }

    @Transactional
    public HealthRecordResponse createRecord(HealthRecordRequest request) {
        User currentUser = currentUserService.requireCurrentUser();
        Pet pet = petService.requireAccessiblePet(request.petId(), currentUser);

        if (request.nextDueDate() != null && request.nextDueDate().isBefore(request.recordDate())) {
            throw new BadRequestException("Next due date cannot be earlier than the record date");
        }

        User vet = null;
        if (request.vetId() != null) {
            vet = userRepository.findById(request.vetId())
                    .filter(user -> user.getRole() == UserRole.VET)
                    .orElseThrow(() -> new ResourceNotFoundException("Veterinarian not found with id " + request.vetId()));
        } else if (currentUser.getRole() == UserRole.VET) {
            vet = currentUser;
        }

        HealthRecord record = new HealthRecord();
        record.setPet(pet);
        record.setVet(vet);
        record.setRecordType(request.recordType());
        record.setTitle(request.title().trim());
        record.setDescription(request.description().trim());
        record.setRecordDate(request.recordDate());
        record.setNextDueDate(request.nextDueDate());

        return toResponse(healthRecordRepository.save(record));
    }

    private HealthRecordResponse toResponse(HealthRecord record) {
        return new HealthRecordResponse(
                record.getId(),
                record.getPet().getId(),
                record.getPet().getName(),
                record.getVet() != null ? record.getVet().getId() : null,
                record.getVet() != null ? record.getVet().getFullName() : null,
                record.getRecordType(),
                record.getTitle(),
                record.getDescription(),
                record.getRecordDate(),
                record.getNextDueDate(),
                record.getCreatedAt()
        );
    }
}
