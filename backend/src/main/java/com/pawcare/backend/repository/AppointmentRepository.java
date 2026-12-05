package com.pawcare.backend.repository;

import com.pawcare.backend.entity.Appointment;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @EntityGraph(attributePaths = {"pet", "pet.owner", "service", "vet"})
    List<Appointment> findByPetOwnerIdOrderByAppointmentDateDesc(Long ownerId);

    @EntityGraph(attributePaths = {"pet", "pet.owner", "service", "vet"})
    List<Appointment> findByVetIdOrderByAppointmentDateDesc(Long vetId);

    @EntityGraph(attributePaths = {"pet", "pet.owner", "service", "vet"})
    List<Appointment> findAllByOrderByAppointmentDateDesc();

    @Override
    @EntityGraph(attributePaths = {"pet", "pet.owner", "service", "vet"})
    Optional<Appointment> findById(Long id);
}
