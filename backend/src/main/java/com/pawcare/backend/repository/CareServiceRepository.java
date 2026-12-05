package com.pawcare.backend.repository;

import com.pawcare.backend.entity.CareService;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CareServiceRepository extends JpaRepository<CareService, Long> {

    List<CareService> findByActiveTrueOrderByIdAsc();
}
