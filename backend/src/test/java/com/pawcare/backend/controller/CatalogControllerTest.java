package com.pawcare.backend.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pawcare.backend.config.CorsConfig;
import com.pawcare.backend.dto.ServiceDto;
import com.pawcare.backend.dto.VeterinarianDto;
import com.pawcare.backend.exception.GlobalExceptionHandler;
import com.pawcare.backend.exception.ResourceNotFoundException;
import com.pawcare.backend.repository.UserRepository;
import com.pawcare.backend.security.JwtAuthenticationFilter;
import com.pawcare.backend.security.JwtService;
import com.pawcare.backend.security.SecurityConfig;
import com.pawcare.backend.service.CatalogService;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CatalogController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
class CatalogControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CatalogService catalogService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void servicesEndpointReturnsDatabaseServicesWithoutAuthentication() throws Exception {
        ServiceDto service = new ServiceDto(
                1L,
                "veterinary-consultations",
                "Veterinary Consultations",
                "Clinical checkups and diagnostic evaluations.",
                45,
                new BigDecimal("65.00")
        );
        when(catalogService.getActiveServices()).thenReturn(List.of(service));

        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].slug").value("veterinary-consultations"))
                .andExpect(jsonPath("$[0].name").value("Veterinary Consultations"));
    }

    @Test
    void veterinariansEndpointReturnsDatabaseVeterinariansWithoutAuthentication() throws Exception {
        VeterinarianDto vet = new VeterinarianDto(
                1L,
                "Dr. Elena Vance",
                "DVM, Companion Medicine",
                "Preventive & Internal Medicine",
                "11 years clinical experience",
                "Mon – Fri · 9:00 AM – 5:00 PM",
                "Focuses on long-term wellness planning.",
                "EV"
        );
        when(catalogService.getVeterinarians()).thenReturn(List.of(vet));

        mockMvc.perform(get("/api/veterinarians"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].fullName").value("Dr. Elena Vance"))
                .andExpect(jsonPath("$[0].initials").value("EV"));
    }

    @Test
    void veterinarianByIdReturnsProfileWithoutAuthentication() throws Exception {
        VeterinarianDto vet = new VeterinarianDto(
                1L,
                "Dr. Elena Vance",
                "DVM, Companion Medicine",
                "Preventive & Internal Medicine",
                "11 years clinical experience",
                "Mon – Fri · 9:00 AM – 5:00 PM",
                "Focuses on long-term wellness planning.",
                "EV"
        );
        when(catalogService.getVeterinarianById(1L)).thenReturn(vet);

        mockMvc.perform(get("/api/veterinarians/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.fullName").value("Dr. Elena Vance"));
    }

    @Test
    void veterinarianByIdReturnsNotFoundWhenMissing() throws Exception {
        when(catalogService.getVeterinarianById(999L))
                .thenThrow(new ResourceNotFoundException("Veterinarian not found with id 999"));

        mockMvc.perform(get("/api/veterinarians/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Veterinarian not found with id 999"));
    }

    @Test
    void veterinariansEndpointReturnsEmptyArrayWhenNoVeterinariansExist() throws Exception {
        when(catalogService.getVeterinarians()).thenReturn(List.of());

        mockMvc.perform(get("/api/veterinarians"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
