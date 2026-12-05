package com.pawcare.backend.service;

import com.pawcare.backend.dto.AppointmentRequest;
import com.pawcare.backend.dto.AppointmentResponse;
import com.pawcare.backend.dto.AppointmentStatusRequest;
import com.pawcare.backend.entity.Appointment;
import com.pawcare.backend.entity.AppointmentStatus;
import com.pawcare.backend.entity.CareService;
import com.pawcare.backend.entity.Pet;
import com.pawcare.backend.entity.User;
import com.pawcare.backend.entity.UserRole;
import com.pawcare.backend.exception.BadRequestException;
import com.pawcare.backend.exception.ResourceNotFoundException;
import com.pawcare.backend.repository.AppointmentRepository;
import com.pawcare.backend.repository.CareServiceRepository;
import com.pawcare.backend.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PetService petService;
    private final CareServiceRepository careServiceRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PetService petService,
            CareServiceRepository careServiceRepository,
            UserRepository userRepository,
            CurrentUserService currentUserService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.petService = petService;
        this.careServiceRepository = careServiceRepository;
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> listAppointments() {
        User currentUser = currentUserService.requireCurrentUser();
        List<Appointment> list = switch (currentUser.getRole()) {
            case OWNER -> appointmentRepository.findByPetOwnerIdOrderByAppointmentDateDesc(currentUser.getId());
            case VET -> appointmentRepository.findByVetIdOrderByAppointmentDateDesc(currentUser.getId());
            case ADMIN -> appointmentRepository.findAllByOrderByAppointmentDateDesc();
        };
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional
    public AppointmentResponse createAppointment(AppointmentRequest request) {
        User currentUser = currentUserService.requireCurrentUser();
        Pet pet = petService.requireAccessiblePet(request.petId(), currentUser);

        if (request.appointmentDate().isBefore(LocalDateTime.now().minusMinutes(5))) {
            throw new BadRequestException("Appointment date and time must be in the future");
        }

        CareService service = careServiceRepository.findById(request.serviceId())
                .filter(CareService::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id " + request.serviceId()));

        User vet = userRepository.findById(request.vetId())
                .filter(user -> user.getRole() == UserRole.VET)
                .orElseThrow(() -> new ResourceNotFoundException("Veterinarian not found with id " + request.vetId()));

        Appointment appointment = new Appointment();
        appointment.setPet(pet);
        appointment.setService(service);
        appointment.setVet(vet);
        appointment.setAppointmentDate(request.appointmentDate());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setNotes(trimToNull(request.notes()));

        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse updateStatus(Long appointmentId, AppointmentStatusRequest request) {
        User currentUser = currentUserService.requireCurrentUser();
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id " + appointmentId));

        if (currentUser.getRole() == UserRole.OWNER) {
            if (!appointment.getPet().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to update this appointment");
            }
            if (request.status() != AppointmentStatus.CANCELLED) {
                throw new AccessDeniedException("Pet owners may only cancel scheduled appointments");
            }
        }

        appointment.setStatus(request.status());
        return toResponse(appointmentRepository.save(appointment));
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        return new AppointmentResponse(
                appointment.getId(),
                appointment.getPet().getId(),
                appointment.getPet().getName(),
                appointment.getService().getId(),
                appointment.getService().getName(),
                appointment.getVet().getId(),
                appointment.getVet().getFullName(),
                appointment.getAppointmentDate(),
                appointment.getStatus(),
                appointment.getNotes(),
                appointment.getCreatedAt()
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
