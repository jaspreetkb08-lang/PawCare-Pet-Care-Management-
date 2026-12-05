package com.pawcare.backend.repository;

import com.pawcare.backend.entity.Pet;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetRepository extends JpaRepository<Pet, Long> {

    @EntityGraph(attributePaths = "owner")
    List<Pet> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    @EntityGraph(attributePaths = "owner")
    List<Pet> findAllByOrderByCreatedAtDesc();

    @Override
    @EntityGraph(attributePaths = "owner")
    Optional<Pet> findById(Long id);
}
