package com.pawcare.backend.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pawcare.backend.config.CorsConfig;
import com.pawcare.backend.dto.PetRequest;
import com.pawcare.backend.dto.PetResponse;
import com.pawcare.backend.exception.GlobalExceptionHandler;
import com.pawcare.backend.repository.UserRepository;
import com.pawcare.backend.security.JwtAuthenticationFilter;
import com.pawcare.backend.security.JwtService;
import com.pawcare.backend.security.SecurityConfig;
import com.pawcare.backend.service.PetService;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PetController.class)
@Import({
        SecurityConfig.class,
        CorsConfig.class,
        JwtAuthenticationFilter.class,
        GlobalExceptionHandler.class
})
class PetControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PetService petService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void listPetsRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/pets"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void listPetsReturnsAuthenticatedOwnersPets() throws Exception {
        PetResponse pet = new PetResponse(
                10L,
                4L,
                "Test Owner",
                "Milo",
                "Dog",
                "Golden Retriever",
                3,
                new BigDecimal("24.50"),
                "Up to date on rabies vaccine",
                Instant.parse("2026-12-05T09:00:00Z")
        );
        when(petService.listPets()).thenReturn(List.of(pet));

        mockMvc.perform(get("/api/pets").with(user("owner@example.com").roles("OWNER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(10))
                .andExpect(jsonPath("$[0].name").value("Milo"))
                .andExpect(jsonPath("$[0].species").value("Dog"))
                .andExpect(jsonPath("$[0].ownerId").value(4));
    }

    @Test
    void createPetValidatesInputAndReturnsCreated() throws Exception {
        PetResponse created = new PetResponse(
                11L,
                4L,
                "Test Owner",
                "Luna",
                "Cat",
                "British Shorthair",
                2,
                new BigDecimal("4.20"),
                null,
                Instant.parse("2026-12-05T09:05:00Z")
        );
        when(petService.createPet(any(PetRequest.class))).thenReturn(created);

        mockMvc.perform(post("/api/pets")
                        .with(user("owner@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Luna",
                                  "species": "Cat",
                                  "breed": "British Shorthair",
                                  "ageYears": 2,
                                  "weightKg": 4.20
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(11))
                .andExpect(jsonPath("$.name").value("Luna"));
    }

    @Test
    void createPetRejectsMissingRequiredFields() throws Exception {
        mockMvc.perform(post("/api/pets")
                        .with(user("owner@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "",
                                  "species": ""
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").value("Pet name is required"))
                .andExpect(jsonPath("$.fieldErrors.species").value("Species is required"));
    }

    @Test
    void updatePetReturnsForbiddenWhenOwnedByAnotherUser() throws Exception {
        when(petService.updatePet(eq(99L), any(PetRequest.class)))
                .thenThrow(new AccessDeniedException("You do not have permission to access this pet"));

        mockMvc.perform(put("/api/pets/99")
                        .with(user("other@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bella",
                                  "species": "Dog"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void deletePetReturnsNoContent() throws Exception {
        doNothing().when(petService).deletePet(10L);

        mockMvc.perform(delete("/api/pets/10").with(user("owner@example.com").roles("OWNER")))
                .andExpect(status().isNoContent());
    }

    @Test
    void deletePetReturnsForbiddenWhenOwnedByAnotherUser() throws Exception {
        doThrow(new AccessDeniedException("You do not have permission to access this pet"))
                .when(petService).deletePet(99L);

        mockMvc.perform(delete("/api/pets/99").with(user("other@example.com").roles("OWNER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidPetIdReturnsBadRequestInsteadOfServerError() throws Exception {
        mockMvc.perform(get("/api/pets/not-a-number").with(user("owner@example.com").roles("OWNER")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value for parameter: id"));
    }
}
