package com.pawcare.backend.controller;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pawcare.backend.config.CorsConfig;
import com.pawcare.backend.repository.UserRepository;
import com.pawcare.backend.security.JwtAuthenticationFilter;
import com.pawcare.backend.security.JwtService;
import com.pawcare.backend.security.SecurityConfig;
import com.pawcare.backend.service.HealthService;
import java.sql.Connection;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(HealthController.class)
@Import({
        HealthService.class,
        SecurityConfig.class,
        CorsConfig.class,
        JwtAuthenticationFilter.class
})
@TestPropertySource(properties = "app.cors.allowed-origins=https://pawcare-frontend.example,http://localhost:4200")
class HealthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DataSource dataSource;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void healthEndpointReturnsUpWithoutAuthentication() throws Exception {
        Connection mockConnection = mock(Connection.class);
        when(dataSource.getConnection()).thenReturn(mockConnection);
        when(mockConnection.isValid(2)).thenReturn(true);

        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("pawcare-backend"))
                .andExpect(jsonPath("$.databaseStatus").value("CONNECTED"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void unconfiguredProtectedEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/protected-check"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void corsAllowsConfiguredDeployedFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/health")
                        .header("Origin", "https://pawcare-frontend.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://pawcare-frontend.example"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    void corsRejectsUnconfiguredOrigin() throws Exception {
        mockMvc.perform(options("/api/health")
                        .header("Origin", "https://untrusted.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }
}
