package com.pawcare.backend.controller;

import com.pawcare.backend.dto.HealthRecordRequest;
import com.pawcare.backend.dto.HealthRecordResponse;
import com.pawcare.backend.service.HealthRecordService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health-records")
public class HealthRecordController {

    private final HealthRecordService healthRecordService;

    public HealthRecordController(HealthRecordService healthRecordService) {
        this.healthRecordService = healthRecordService;
    }

    @GetMapping
    public ResponseEntity<List<HealthRecordResponse>> listRecords(
            @RequestParam(required = false) Long petId
    ) {
        return ResponseEntity.ok(healthRecordService.listRecords(petId));
    }

    @PostMapping
    public ResponseEntity<HealthRecordResponse> createRecord(
            @Valid @RequestBody HealthRecordRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(healthRecordService.createRecord(request));
    }
}
