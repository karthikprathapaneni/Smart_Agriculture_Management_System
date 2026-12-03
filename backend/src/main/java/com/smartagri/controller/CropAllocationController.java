package com.smartagri.controller;

import com.smartagri.dto.request.CropAllocationRequest;
import com.smartagri.dto.request.LifecycleStageUpdateRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.CropAllocationResponse;
import com.smartagri.dto.response.LifecycleRecordResponse;
import com.smartagri.entity.*;
import com.smartagri.enums.AllocationStatus;
import com.smartagri.enums.CropLifecycleStage;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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
    private final UserRepository userRepository;

    public CropAllocationController(CropAllocationRepository allocationRepository,
                                    FieldRepository fieldRepository,
                                    CropRepository cropRepository,
                                    CropLifecycleRecordRepository lifecycleRepository,
                                    UserRepository userRepository) {
        this.allocationRepository = allocationRepository;
        this.fieldRepository = fieldRepository;
        this.cropRepository = cropRepository;
        this.lifecycleRepository = lifecycleRepository;
        this.userRepository = userRepository;
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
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

    private LifecycleRecordResponse toLifecycleResponse(CropLifecycleRecord r) {
        LifecycleRecordResponse dto = new LifecycleRecordResponse();
        dto.setId(r.getId());
        dto.setAllocationId(r.getCropAllocation().getId());
        dto.setStage(r.getStage());
        dto.setStartDate(r.getStartDate());
        dto.setExpectedEndDate(r.getExpectedEndDate());
        dto.setActualEndDate(r.getActualEndDate());
        dto.setObservations(r.getObservations());
        dto.setCompleted(r.isCompleted());
        return dto;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CropAllocationResponse>>> getAllAllocations(Authentication auth) {
        User user = currentUser(auth);
        List<CropAllocation> list = user.getRole() == UserRole.ADMIN
                ? allocationRepository.findAll()
                : allocationRepository.findByFieldFarmOwnerId(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Allocations retrieved", list.stream().map(this::toResponse).collect(Collectors.toList())));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CropAllocationResponse>> createAllocation(@Valid @RequestBody CropAllocationRequest req, Authentication auth) {
        User user = currentUser(auth);
        Field field = fieldRepository.findById(req.getFieldId()).orElseThrow(() -> new IllegalArgumentException("Field not found"));
        if (user.getRole() != UserRole.ADMIN && !field.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to field");
        }
        if (allocationRepository.existsByFieldIdAndStatus(field.getId(), AllocationStatus.ACTIVE)) {
            throw new IllegalStateException("Field '" + field.getFieldName() + "' already has an ACTIVE crop allocation. Complete or abandon it before allocating a new crop.");
        }
        Crop crop = cropRepository.findById(req.getCropId()).orElseThrow(() -> new IllegalArgumentException("Crop not found"));

        CropAllocation alloc = new CropAllocation();
        alloc.setField(field);
        alloc.setCrop(crop);
        alloc.setAllocatedDate(req.getAllocatedDate());
        alloc.setSowingDate(req.getSowingDate());
        if (req.getExpectedHarvestDate() != null) {
            alloc.setExpectedHarvestDate(req.getExpectedHarvestDate());
        } else if (crop.getTypicalGrowthDurationDays() != null) {
            alloc.setExpectedHarvestDate(req.getAllocatedDate().plusDays(crop.getTypicalGrowthDurationDays()));
        }
        alloc.setSeason(req.getSeason());
        alloc.setStatus(AllocationStatus.ACTIVE);
        alloc.setNotes(req.getNotes());

        CropAllocation saved = allocationRepository.save(alloc);

        CropLifecycleRecord initStage = new CropLifecycleRecord();
        initStage.setCropAllocation(saved);
        initStage.setStage(CropLifecycleStage.LAND_PREPARATION);
        initStage.setStartDate(req.getAllocatedDate());
        initStage.setObservations("Land preparation started for " + crop.getCropName());
        lifecycleRepository.save(initStage);

        return ResponseEntity.ok(ApiResponse.ok("Crop allocated to field", toResponse(saved)));
    }

    @PatchMapping("/{id}/stage")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CropAllocationResponse>> advanceStage(@PathVariable Long id,
                                                                           @Valid @RequestBody LifecycleStageUpdateRequest req,
                                                                           Authentication auth) {
        User user = currentUser(auth);
        CropAllocation alloc = allocationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Allocation not found"));
        if (user.getRole() != UserRole.ADMIN && !alloc.getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to allocation");
        }

        List<CropLifecycleRecord> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(id);
        for (CropLifecycleRecord r : records) {
            if (!r.isCompleted()) {
                r.setCompleted(true);
                r.setActualEndDate(req.getStartDate());
                lifecycleRepository.save(r);
            }
        }

        CropLifecycleRecord newStage = new CropLifecycleRecord();
        newStage.setCropAllocation(alloc);
        newStage.setStage(req.getStage());
        newStage.setStartDate(req.getStartDate());
        newStage.setExpectedEndDate(req.getExpectedEndDate());
        newStage.setObservations(req.getObservations());
        if (req.getStage() == CropLifecycleStage.HARVESTING) {
            newStage.setCompleted(true);
            newStage.setActualEndDate(req.getStartDate());
        }
        lifecycleRepository.save(newStage);

        if (req.getStage() == CropLifecycleStage.HARVESTING) {
            alloc.setStatus(AllocationStatus.COMPLETED);
            alloc.setActualHarvestDate(req.getStartDate());
            allocationRepository.save(alloc);
        }

        return ResponseEntity.ok(ApiResponse.ok("Lifecycle stage updated to " + req.getStage(), toResponse(alloc)));
    }

    @GetMapping("/{id}/lifecycle")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LifecycleRecordResponse>>> getLifecycleHistory(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        CropAllocation alloc = allocationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Allocation not found"));
        if (user.getRole() != UserRole.ADMIN && !alloc.getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        List<LifecycleRecordResponse> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(id)
                .stream().map(this::toLifecycleResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Lifecycle history retrieved", records));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAllocation(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        CropAllocation alloc = allocationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Allocation not found"));
        if (user.getRole() != UserRole.ADMIN && !alloc.getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        allocationRepository.delete(alloc);
        return ResponseEntity.ok(ApiResponse.ok("Allocation deleted", null));
    }
}
