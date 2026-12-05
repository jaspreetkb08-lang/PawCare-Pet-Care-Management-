package com.pawcare.backend.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pawcare.backend.config.CorsConfig;
import com.pawcare.backend.dto.AppointmentRequest;
import com.pawcare.backend.dto.AppointmentResponse;
import com.pawcare.backend.dto.AppointmentStatusRequest;
import com.pawcare.backend.entity.AppointmentStatus;
import com.pawcare.backend.exception.GlobalExceptionHandler;
import com.pawcare.backend.repository.UserRepository;
import com.pawcare.backend.security.JwtAuthenticationFilter;
import com.pawcare.backend.security.JwtService;
import com.pawcare.backend.security.SecurityConfig;
import com.pawcare.backend.service.AppointmentService;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AppointmentController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
class AppointmentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AppointmentService appointmentService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void listAppointmentsRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/appointments"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createAndListAndCancelAppointmentWorksForAuthenticatedOwner() throws Exception {
        AppointmentResponse scheduled = new AppointmentResponse(
                5L,
                10L,
                "Milo",
                1L,
                "Veterinary Consultations",
                1L,
                "Dr. Elena Vance",
                LocalDateTime.of(2026, 12, 20, 10, 30),
                AppointmentStatus.SCHEDULED,
                "Annual wellness exam",
                Instant.parse("2026-12-05T10:00:00Z")
        );

        when(appointmentService.createAppointment(any(AppointmentRequest.class))).thenReturn(scheduled);
        when(appointmentService.listAppointments()).thenReturn(List.of(scheduled));
        when(appointmentService.updateStatus(eq(5L), any(AppointmentStatusRequest.class)))
                .thenReturn(new AppointmentResponse(
                        5L,
                        10L,
                        "Milo",
                        1L,
                        "Veterinary Consultations",
                        1L,
                        "Dr. Elena Vance",
                        LocalDateTime.of(2026, 12, 20, 10, 30),
                        AppointmentStatus.CANCELLED,
                        "Annual wellness exam",
                        Instant.parse("2026-12-05T10:00:00Z")
                ));

        mockMvc.perform(post("/api/appointments")
                        .with(user("owner@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "petId": 10,
                                  "serviceId": 1,
                                  "vetId": 1,
                                  "appointmentDate": "2026-12-20T10:30:00",
                                  "notes": "Annual wellness exam"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.status").value("SCHEDULED"));

        mockMvc.perform(get("/api/appointments").with(user("owner@example.com").roles("OWNER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].petName").value("Milo"));

        mockMvc.perform(patch("/api/appointments/5/status")
                        .with(user("owner@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "CANCELLED"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }
}
