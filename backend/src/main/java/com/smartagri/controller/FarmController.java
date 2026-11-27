package com.smartagri.controller;

import com.smartagri.dto.request.FarmRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FarmResponse;
import com.smartagri.entity.Farm;
import com.smartagri.entity.User;
import com.smartagri.repository.FarmRepository;
import com.smartagri.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/farms")
public class FarmController {

    private final FarmRepository farmRepository;
    private final UserRepository userRepository;

    public FarmController(FarmRepository farmRepository, UserRepository userRepository) {
        this.farmRepository = farmRepository;
        this.userRepository = userRepository;
    }

    private FarmResponse toResponse(Farm farm) {
        FarmResponse res = new FarmResponse();
        res.setId(farm.getId());
        res.setName(farm.getName());
        res.setLocation(farm.getLocation());
        res.setTotalAreaHectares(farm.getTotalAreaHectares());
        res.setFarmType(farm.getFarmType());
        res.setDescription(farm.getDescription());
        res.setEstablishedDate(farm.getEstablishedDate());
        res.setOwnerId(farm.getOwner().getId());
        res.setOwnerName(farm.getOwner().getFullName());
        res.setCreatedAt(farm.getCreatedAt());
        return res;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FarmResponse>>> getAllFarms(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        List<Farm> farms = farmRepository.findByOwnerId(user.getId());
        List<FarmResponse> responses = farms.stream().map(this::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Farms retrieved", responses));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FarmResponse>> createFarm(@Valid @RequestBody FarmRequest req, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        Farm farm = new Farm();
        farm.setName(req.getName());
        farm.setLocation(req.getLocation());
        farm.setTotalAreaHectares(req.getTotalAreaHectares());
        farm.setFarmType(req.getFarmType());
        farm.setDescription(req.getDescription());
        farm.setEstablishedDate(req.getEstablishedDate());
        farm.setOwner(user);

        Farm saved = farmRepository.save(farm);
        return ResponseEntity.ok(ApiResponse.ok("Farm created successfully", toResponse(saved)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FarmResponse>> getFarmById(@PathVariable Long id) {
        Farm farm = farmRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Farm not found: " + id));
        return ResponseEntity.ok(ApiResponse.ok("Farm found", toResponse(farm)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FarmResponse>> updateFarm(@PathVariable Long id, @Valid @RequestBody FarmRequest req) {
        Farm farm = farmRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Farm not found: " + id));
        farm.setName(req.getName());
        farm.setLocation(req.getLocation());
        farm.setTotalAreaHectares(req.getTotalAreaHectares());
        farm.setFarmType(req.getFarmType());
        farm.setDescription(req.getDescription());
        farm.setEstablishedDate(req.getEstablishedDate());

        Farm updated = farmRepository.save(farm);
        return ResponseEntity.ok(ApiResponse.ok("Farm updated successfully", toResponse(updated)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFarm(@PathVariable Long id) {
        farmRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Farm deleted successfully", null));
    }
}
