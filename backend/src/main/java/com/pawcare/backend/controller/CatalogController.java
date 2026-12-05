package com.pawcare.backend.controller;

import com.pawcare.backend.dto.ServiceDto;
import com.pawcare.backend.dto.VeterinarianDto;
import com.pawcare.backend.service.CatalogService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/services")
    public ResponseEntity<List<ServiceDto>> listServices() {
        return ResponseEntity.ok(catalogService.getActiveServices());
    }

    @GetMapping("/veterinarians")
    public ResponseEntity<List<VeterinarianDto>> listVeterinarians() {
        return ResponseEntity.ok(catalogService.getVeterinarians());
    }

    @GetMapping("/veterinarians/{id}")
    public ResponseEntity<VeterinarianDto> getVeterinarian(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getVeterinarianById(id));
    }
}
