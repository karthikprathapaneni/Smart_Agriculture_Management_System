package com.smartagri.controller;

import com.smartagri.dto.request.CropRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.entity.Crop;
import com.smartagri.repository.CropRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/crops")
public class CropController {

    private final CropRepository cropRepository;

    public CropController(CropRepository cropRepository) {
        this.cropRepository = cropRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Crop>>> getAllCrops() {
        return ResponseEntity.ok(ApiResponse.ok("Crops retrieved", cropRepository.findAll()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Crop>> createCrop(@Valid @RequestBody CropRequest req) {
        Crop crop = new Crop(req.getCropName(), req.getVariety(), req.getCategory(), req.getTypicalGrowthDurationDays(), req.getDescription());
        Crop saved = cropRepository.save(crop);
        return ResponseEntity.ok(ApiResponse.ok("Crop registered successfully", saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Crop>> updateCrop(@PathVariable Long id, @Valid @RequestBody CropRequest req) {
        Crop crop = cropRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Crop not found: " + id));
        crop.setCropName(req.getCropName());
        crop.setVariety(req.getVariety());
        crop.setCategory(req.getCategory());
        crop.setTypicalGrowthDurationDays(req.getTypicalGrowthDurationDays());
        crop.setDescription(req.getDescription());
        return ResponseEntity.ok(ApiResponse.ok("Crop updated successfully", cropRepository.save(crop)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCrop(@PathVariable Long id) {
        cropRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Crop deleted successfully", null));
    }
}
