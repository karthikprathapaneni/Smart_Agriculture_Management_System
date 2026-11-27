package com.smartagri.controller;

import com.smartagri.dto.response.ApiResponse;
import com.smartagri.entity.Crop;
import com.smartagri.repository.CropRepository;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<ApiResponse<Crop>> createCrop(@RequestBody Crop crop) {
        Crop saved = cropRepository.save(crop);
        return ResponseEntity.ok(ApiResponse.ok("Crop registered successfully", saved));
    }
}
