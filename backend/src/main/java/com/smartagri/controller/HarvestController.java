package com.smartagri.controller;

import com.smartagri.dto.request.HarvestRecordRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.HarvestRecordResponse;
import com.smartagri.entity.CropAllocation;
import com.smartagri.entity.HarvestRecord;
import com.smartagri.entity.User;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.CropAllocationRepository;
import com.smartagri.repository.HarvestRecordRepository;
import com.smartagri.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/harvests")
public class HarvestController {

    private final HarvestRecordRepository harvestRepository;
    private final CropAllocationRepository allocationRepository;
    private final UserRepository userRepository;

    public HarvestController(HarvestRecordRepository harvestRepository,
                             CropAllocationRepository allocationRepository,
                             UserRepository userRepository) {
        this.harvestRepository = harvestRepository;
        this.allocationRepository = allocationRepository;
        this.userRepository = userRepository;
    }

    public static HarvestRecordResponse toResponse(HarvestRecord hr) {
        HarvestRecordResponse res = new HarvestRecordResponse();
        res.setId(hr.getId());
        res.setAllocationId(hr.getCropAllocation().getId());
        res.setCropName(hr.getCropAllocation().getCrop().getCropName());
        res.setCropVariety(hr.getCropAllocation().getCrop().getVariety());
        res.setFieldName(hr.getCropAllocation().getField().getFieldName());
        res.setFarmName(hr.getCropAllocation().getField().getFarm().getName());
        res.setSeason(hr.getCropAllocation().getSeason());
        res.setHarvestDate(hr.getHarvestDate());
        res.setQuantityKg(hr.getQuantityKg());
        res.setQualityGrade(hr.getQualityGrade());
        res.setStorageLocation(hr.getStorageLocation());
        res.setMarketPricePerKg(hr.getMarketPricePerKg());
        if (hr.getMarketPricePerKg() != null && hr.getQuantityKg() != null) {
            res.setTotalValue(hr.getQuantityKg() * hr.getMarketPricePerKg());
        }
        res.setNotes(hr.getNotes());
        return res;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<HarvestRecordResponse>>> getAllHarvests(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        List<HarvestRecord> list = user.getRole() == UserRole.ADMIN
                ? harvestRepository.findAllByOrderByHarvestDateDesc()
                : harvestRepository.findByCropAllocationFieldFarmOwnerIdOrderByHarvestDateDesc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Harvest records retrieved",
                list.stream().map(HarvestController::toResponse).collect(Collectors.toList())));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<HarvestRecordResponse>> createHarvest(@Valid @RequestBody HarvestRecordRequest req, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        CropAllocation alloc = allocationRepository.findById(req.getAllocationId())
                .orElseThrow(() -> new IllegalArgumentException("Crop allocation not found"));
        if (user.getRole() != UserRole.ADMIN && !alloc.getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }

        HarvestRecord hr = new HarvestRecord();
        hr.setCropAllocation(alloc);
        hr.setHarvestDate(req.getHarvestDate());
        hr.setQuantityKg(req.getQuantityKg());
        hr.setQualityGrade(req.getQualityGrade());
        hr.setStorageLocation(req.getStorageLocation());
        hr.setMarketPricePerKg(req.getMarketPricePerKg());
        hr.setNotes(req.getNotes());

        HarvestRecord saved = harvestRepository.save(hr);
        return ResponseEntity.ok(ApiResponse.ok("Harvest recorded successfully", toResponse(saved)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteHarvest(@PathVariable Long id, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        HarvestRecord hr = harvestRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Harvest record not found"));
        if (user.getRole() != UserRole.ADMIN && !hr.getCropAllocation().getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        harvestRepository.delete(hr);
        return ResponseEntity.ok(ApiResponse.ok("Harvest record deleted", null));
    }
}
