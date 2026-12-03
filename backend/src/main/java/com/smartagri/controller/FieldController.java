package com.smartagri.controller;

import com.smartagri.dto.request.FieldRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FieldResponse;
import com.smartagri.entity.Farm;
import com.smartagri.entity.Field;
import com.smartagri.entity.User;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.FarmRepository;
import com.smartagri.repository.FieldRepository;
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
@RequestMapping("/api/v1/fields")
public class FieldController {

    private final FieldRepository fieldRepository;
    private final FarmRepository farmRepository;
    private final UserRepository userRepository;

    public FieldController(FieldRepository fieldRepository, FarmRepository farmRepository, UserRepository userRepository) {
        this.fieldRepository = fieldRepository;
        this.farmRepository = farmRepository;
        this.userRepository = userRepository;
    }

    private FieldResponse toResponse(Field field) {
        FieldResponse res = new FieldResponse();
        res.setId(field.getId());
        res.setFarmId(field.getFarm().getId());
        res.setFarmName(field.getFarm().getName());
        res.setFieldName(field.getFieldName());
        res.setAreaHectares(field.getAreaHectares());
        res.setSoilType(field.getSoilType());
        res.setIrrigationType(field.getIrrigationType());
        res.setGpsLatitude(field.getGpsLatitude());
        res.setGpsLongitude(field.getGpsLongitude());
        res.setActive(field.isActive());
        return res;
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<FieldResponse>>> getAllFields(Authentication auth) {
        User user = currentUser(auth);
        List<Field> fields = user.getRole() == UserRole.ADMIN
                ? fieldRepository.findAll()
                : fieldRepository.findByFarmOwnerId(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Fields retrieved", fields.stream().map(this::toResponse).collect(Collectors.toList())));
    }

    @GetMapping("/farm/{farmId}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<FieldResponse>>> getFieldsByFarm(@PathVariable Long farmId, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(farmId).orElseThrow(() -> new IllegalArgumentException("Farm not found: " + farmId));
        if (user.getRole() != UserRole.ADMIN && !farm.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to farm fields");
        }
        List<Field> fields = fieldRepository.findByFarmId(farmId);
        return ResponseEntity.ok(ApiResponse.ok("Fields retrieved", fields.stream().map(this::toResponse).collect(Collectors.toList())));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FieldResponse>> createField(@Valid @RequestBody FieldRequest req, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(req.getFarmId())
                .orElseThrow(() -> new IllegalArgumentException("Farm not found: " + req.getFarmId()));
        if (user.getRole() != UserRole.ADMIN && !farm.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to add field to this farm");
        }

        Field field = new Field();
        field.setFarm(farm);
        field.setFieldName(req.getFieldName());
        field.setAreaHectares(req.getAreaHectares());
        field.setSoilType(req.getSoilType());
        field.setIrrigationType(req.getIrrigationType());
        field.setGpsLatitude(req.getGpsLatitude());
        field.setGpsLongitude(req.getGpsLongitude());
        field.setActive(true);

        Field saved = fieldRepository.save(field);
        return ResponseEntity.ok(ApiResponse.ok("Field created successfully", toResponse(saved)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FieldResponse>> updateField(@PathVariable Long id, @Valid @RequestBody FieldRequest req, Authentication auth) {
        User user = currentUser(auth);
        Field field = fieldRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Field not found: " + id));
        if (user.getRole() != UserRole.ADMIN && !field.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to update field");
        }

        field.setFieldName(req.getFieldName());
        field.setAreaHectares(req.getAreaHectares());
        field.setSoilType(req.getSoilType());
        field.setIrrigationType(req.getIrrigationType());
        field.setGpsLatitude(req.getGpsLatitude());
        field.setGpsLongitude(req.getGpsLongitude());

        return ResponseEntity.ok(ApiResponse.ok("Field updated successfully", toResponse(fieldRepository.save(field))));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteField(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        Field field = fieldRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Field not found: " + id));
        if (user.getRole() != UserRole.ADMIN && !field.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to delete field");
        }
        fieldRepository.delete(field);
        return ResponseEntity.ok(ApiResponse.ok("Field deleted successfully", null));
    }
}
