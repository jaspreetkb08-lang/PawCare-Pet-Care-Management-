package com.pawcare.backend.service;

import com.pawcare.backend.dto.PetRequest;
import com.pawcare.backend.dto.PetResponse;
import com.pawcare.backend.entity.Pet;
import com.pawcare.backend.entity.User;
import com.pawcare.backend.entity.UserRole;
import com.pawcare.backend.exception.ResourceNotFoundException;
import com.pawcare.backend.repository.PetRepository;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PetService {

    private final PetRepository petRepository;
    private final CurrentUserService currentUserService;

    public PetService(PetRepository petRepository, CurrentUserService currentUserService) {
        this.petRepository = petRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<PetResponse> listPets() {
        User currentUser = currentUserService.requireCurrentUser();
        List<Pet> pets = currentUser.getRole() == UserRole.OWNER
                ? petRepository.findByOwnerIdOrderByCreatedAtDesc(currentUser.getId())
                : petRepository.findAllByOrderByCreatedAtDesc();
        return pets.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PetResponse getPet(Long petId) {
        User currentUser = currentUserService.requireCurrentUser();
        Pet pet = requireAccessiblePet(petId, currentUser);
        return toResponse(pet);
    }

    @Transactional
    public PetResponse createPet(PetRequest request) {
        User owner = currentUserService.requireCurrentUser();
        Pet pet = new Pet();
        pet.setOwner(owner);
        applyRequest(pet, request);
        return toResponse(petRepository.save(pet));
    }

    @Transactional
    public PetResponse updatePet(Long petId, PetRequest request) {
        User currentUser = currentUserService.requireCurrentUser();
        Pet pet = requireAccessiblePet(petId, currentUser);
        applyRequest(pet, request);
        return toResponse(petRepository.save(pet));
    }

    @Transactional
    public void deletePet(Long petId) {
        User currentUser = currentUserService.requireCurrentUser();
        Pet pet = requireAccessiblePet(petId, currentUser);
        petRepository.delete(pet);
    }

    public Pet requireAccessiblePet(Long petId, User user) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id " + petId));
        if (user.getRole() == UserRole.OWNER && !pet.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to access this pet");
        }
        return pet;
    }

    private void applyRequest(Pet pet, PetRequest request) {
        pet.setName(request.name().trim());
        pet.setSpecies(request.species().trim());
        pet.setBreed(trimToNull(request.breed()));
        pet.setAgeYears(request.ageYears());
        pet.setWeightKg(request.weightKg());
        pet.setMedicalNotes(trimToNull(request.medicalNotes()));
    }

    private PetResponse toResponse(Pet pet) {
        return new PetResponse(
                pet.getId(),
                pet.getOwner().getId(),
                pet.getOwner().getFullName(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getAgeYears(),
                pet.getWeightKg(),
                pet.getMedicalNotes(),
                pet.getCreatedAt()
        );
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
