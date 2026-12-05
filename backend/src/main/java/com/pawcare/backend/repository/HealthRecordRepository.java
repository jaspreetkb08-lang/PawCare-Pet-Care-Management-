package com.pawcare.backend.repository;

import com.pawcare.backend.entity.HealthRecord;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {

    @EntityGraph(attributePaths = {"pet", "pet.owner", "vet"})
    List<HealthRecord> findByPetIdOrderByRecordDateDesc(Long petId);

    @EntityGraph(attributePaths = {"pet", "pet.owner", "vet"})
    List<HealthRecord> findByPetOwnerIdOrderByRecordDateDesc(Long ownerId);

    @EntityGraph(attributePaths = {"pet", "pet.owner", "vet"})
    List<HealthRecord> findAllByOrderByRecordDateDesc();
}
