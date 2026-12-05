package com.pawcare.backend.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pawcare.backend.config.CorsConfig;
import com.pawcare.backend.dto.HealthRecordRequest;
import com.pawcare.backend.dto.HealthRecordResponse;
import com.pawcare.backend.entity.RecordType;
import com.pawcare.backend.exception.GlobalExceptionHandler;
import com.pawcare.backend.repository.UserRepository;
import com.pawcare.backend.security.JwtAuthenticationFilter;
import com.pawcare.backend.security.JwtService;
import com.pawcare.backend.security.SecurityConfig;
import com.pawcare.backend.service.HealthRecordService;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(HealthRecordController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
class HealthRecordControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HealthRecordService healthRecordService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void listRecordsRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/health-records"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createAndListRecordsWorksForAuthenticatedOwner() throws Exception {
        HealthRecordResponse record = new HealthRecordResponse(
                3L,
                10L,
                "Milo",
                1L,
                "Dr. Elena Vance",
                RecordType.VACCINATION,
                "Rabies Booster",
                "Annual rabies vaccination completed.",
                LocalDate.of(2026, 12, 1),
                LocalDate.of(2027, 12, 1),
                Instant.parse("2026-12-05T10:00:00Z")
        );

        when(healthRecordService.createRecord(any(HealthRecordRequest.class))).thenReturn(record);
        when(healthRecordService.listRecords(null)).thenReturn(List.of(record));

        mockMvc.perform(post("/api/health-records")
                        .with(user("owner@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "petId": 10,
                                  "vetId": 1,
                                  "recordType": "VACCINATION",
                                  "title": "Rabies Booster",
                                  "description": "Annual rabies vaccination completed.",
                                  "recordDate": "2026-12-01",
                                  "nextDueDate": "2027-12-01"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(3))
                .andExpect(jsonPath("$.recordType").value("VACCINATION"));

        mockMvc.perform(get("/api/health-records").with(user("owner@example.com").roles("OWNER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Rabies Booster"));
    }
}
