package com.smartagri.controller;

import com.smartagri.dto.request.HarvestRecordRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.entity.CropAllocation;
import com.smartagri.entity.HarvestRecord;
import com.smartagri.repository.CropAllocationRepository;
import com.smartagri.repository.HarvestRecordRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/harvests")
public class HarvestController {

    private final HarvestRecordRepository harvestRepository;
    private final CropAllocationRepository allocationRepository;

    public HarvestController(HarvestRecordRepository harvestRepository,
                             CropAllocationRepository allocationRepository) {
        this.harvestRepository = harvestRepository;
        this.allocationRepository = allocationRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<HarvestRecord>>> getAllHarvests() {
        return ResponseEntity.ok(ApiResponse.ok("Harvest records retrieved", harvestRepository.findAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<HarvestRecord>> createHarvest(@Valid @RequestBody HarvestRecordRequest req) {
        CropAllocation alloc = allocationRepository.findById(req.getAllocationId()).orElseThrow();

        HarvestRecord hr = new HarvestRecord();
        hr.setCropAllocation(alloc);
        hr.setHarvestDate(req.getHarvestDate());
        hr.setQuantityKg(req.getQuantityKg());
        hr.setQualityGrade(req.getQualityGrade());
        hr.setStorageLocation(req.getStorageLocation());
        hr.setMarketPricePerKg(req.getMarketPricePerKg());
        hr.setNotes(req.getNotes());

        HarvestRecord saved = harvestRepository.save(hr);
        return ResponseEntity.ok(ApiResponse.ok("Harvest recorded successfully", saved));
    }
}
