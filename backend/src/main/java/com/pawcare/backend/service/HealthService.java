package com.pawcare.backend.service;

import com.pawcare.backend.dto.HealthResponse;
import java.sql.Connection;
import java.time.Instant;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class HealthService {

    private final String applicationName;
    private final DataSource dataSource;

    public HealthService(
            @Value("${spring.application.name:pawcare-backend}") String applicationName,
            DataSource dataSource
    ) {
        this.applicationName = applicationName;
        this.dataSource = dataSource;
    }

    public HealthResponse getHealthStatus() {
        String dbStatus = checkDatabaseConnectivity();
        return new HealthResponse(
                "UP",
                applicationName,
                dbStatus,
                Instant.now()
        );
    }

    private String checkDatabaseConnectivity() {
        try (Connection connection = dataSource.getConnection()) {
            return connection.isValid(2) ? "CONNECTED" : "DISCONNECTED";
        } catch (Exception ex) {
            return "DISCONNECTED";
        }
    }
}
