package com.smartagri.controller;

import com.smartagri.dto.request.FarmRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FarmResponse;
import com.smartagri.entity.Farm;
import com.smartagri.entity.User;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.FarmRepository;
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

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    private void verifyAccess(Farm farm, User user) {
        if (user.getRole() != UserRole.ADMIN && !farm.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to access this farm.");
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<FarmResponse>>> getAllFarms(Authentication auth) {
        User user = currentUser(auth);
        List<Farm> farms = user.getRole() == UserRole.ADMIN
                ? farmRepository.findAll()
                : farmRepository.findByOwnerId(user.getId());
        List<FarmResponse> responses = farms.stream().map(this::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Farms retrieved", responses));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FarmResponse>> createFarm(@Valid @RequestBody FarmRequest req, Authentication auth) {
        User user = currentUser(auth);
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
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FarmResponse>> getFarmById(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Farm not found: " + id));
        verifyAccess(farm, user);
        return ResponseEntity.ok(ApiResponse.ok("Farm found", toResponse(farm)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FarmResponse>> updateFarm(@PathVariable Long id, @Valid @RequestBody FarmRequest req, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Farm not found: " + id));
        verifyAccess(farm, user);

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
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteFarm(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Farm not found: " + id));
        verifyAccess(farm, user);
        farmRepository.delete(farm);
        return ResponseEntity.ok(ApiResponse.ok("Farm deleted successfully", null));
    }
}
