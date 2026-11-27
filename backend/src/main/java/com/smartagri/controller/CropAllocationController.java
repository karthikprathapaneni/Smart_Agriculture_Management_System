package com.smartagri.controller;

import com.smartagri.dto.request.CropAllocationRequest;
import com.smartagri.dto.request.LifecycleStageUpdateRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.CropAllocationResponse;
import com.smartagri.entity.*;
import com.smartagri.enums.AllocationStatus;
import com.smartagri.enums.CropLifecycleStage;
import com.smartagri.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/allocations")
public class CropAllocationController {

    private final CropAllocationRepository allocationRepository;
    private final FieldRepository fieldRepository;
    private final CropRepository cropRepository;
    private final CropLifecycleRecordRepository lifecycleRepository;

    public CropAllocationController(CropAllocationRepository allocationRepository,
                                    FieldRepository fieldRepository,
                                    CropRepository cropRepository,
                                    CropLifecycleRecordRepository lifecycleRepository) {
        this.allocationRepository = allocationRepository;
        this.fieldRepository = fieldRepository;
        this.cropRepository = cropRepository;
        this.lifecycleRepository = lifecycleRepository;
    }

    private CropAllocationResponse toResponse(CropAllocation alloc) {
        CropAllocationResponse res = new CropAllocationResponse();
        res.setId(alloc.getId());
        res.setFieldId(alloc.getField().getId());
        res.setFieldName(alloc.getField().getFieldName());
        res.setFarmId(alloc.getField().getFarm().getId());
        res.setFarmName(alloc.getField().getFarm().getName());
        res.setCropId(alloc.getCrop().getId());
        res.setCropName(alloc.getCrop().getCropName());
        res.setCropVariety(alloc.getCrop().getVariety());
        res.setAllocatedDate(alloc.getAllocatedDate());
        res.setSowingDate(alloc.getSowingDate());
        res.setExpectedHarvestDate(alloc.getExpectedHarvestDate());
        res.setActualHarvestDate(alloc.getActualHarvestDate());
        res.setSeason(alloc.getSeason());
        res.setStatus(alloc.getStatus());
        res.setNotes(alloc.getNotes());

        List<CropLifecycleRecord> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(alloc.getId());
        if (!records.isEmpty()) {
            res.setCurrentStage(records.get(records.size() - 1).getStage());
        } else {
            res.setCurrentStage(CropLifecycleStage.LAND_PREPARATION);
        }
        return res;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CropAllocationResponse>>> getAllAllocations() {
        List<CropAllocation> list = allocationRepository.findAll();
        return ResponseEntity.ok(ApiResponse.ok("Allocations retrieved", list.stream().map(this::toResponse).collect(Collectors.toList())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CropAllocationResponse>> createAllocation(@Valid @RequestBody CropAllocationRequest req) {
        Field field = fieldRepository.findById(req.getFieldId()).orElseThrow();
        Crop crop = cropRepository.findById(req.getCropId()).orElseThrow();

        CropAllocation alloc = new CropAllocation();
        alloc.setField(field);
        alloc.setCrop(crop);
        alloc.setAllocatedDate(req.getAllocatedDate());
        alloc.setSowingDate(req.getSowingDate());
        alloc.setExpectedHarvestDate(req.getExpectedHarvestDate());
        alloc.setSeason(req.getSeason());
        alloc.setStatus(AllocationStatus.ACTIVE);
        alloc.setNotes(req.getNotes());

        CropAllocation saved = allocationRepository.save(alloc);

        // Initial stage
        CropLifecycleRecord initStage = new CropLifecycleRecord();
        initStage.setCropAllocation(saved);
        initStage.setStage(CropLifecycleStage.LAND_PREPARATION);
        initStage.setStartDate(req.getAllocatedDate());
        initStage.setObservations("Land preparation started");
        lifecycleRepository.save(initStage);

        return ResponseEntity.ok(ApiResponse.ok("Crop allocated to field", toResponse(saved)));
    }

    @PatchMapping("/{id}/stage")
    public ResponseEntity<ApiResponse<CropAllocationResponse>> advanceStage(@PathVariable Long id,
                                                                           @Valid @RequestBody LifecycleStageUpdateRequest req) {
        CropAllocation alloc = allocationRepository.findById(id).orElseThrow();

        // Close previous open stages
        List<CropLifecycleRecord> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(id);
        for (CropLifecycleRecord r : records) {
            if (!r.isCompleted()) {
                r.setCompleted(true);
                r.setActualEndDate(req.getStartDate());
                lifecycleRepository.save(r);
            }
        }

        // Add new stage
        CropLifecycleRecord newStage = new CropLifecycleRecord();
        newStage.setCropAllocation(alloc);
        newStage.setStage(req.getStage());
        newStage.setStartDate(req.getStartDate());
        newStage.setExpectedEndDate(req.getExpectedEndDate());
        newStage.setObservations(req.getObservations());
        lifecycleRepository.save(newStage);

        if (req.getStage() == CropLifecycleStage.HARVESTING) {
            alloc.setStatus(AllocationStatus.COMPLETED);
            alloc.setActualHarvestDate(req.getStartDate());
            allocationRepository.save(alloc);
        }

        return ResponseEntity.ok(ApiResponse.ok("Lifecycle stage updated to " + req.getStage(), toResponse(alloc)));
    }

    @GetMapping("/{id}/lifecycle")
    public ResponseEntity<ApiResponse<List<CropLifecycleRecord>>> getLifecycleHistory(@PathVariable Long id) {
        List<CropLifecycleRecord> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(id);
        return ResponseEntity.ok(ApiResponse.ok("Lifecycle history", records));
    }
}
