package com.smartagri.controller;

import com.smartagri.dto.request.FieldRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FieldResponse;
import com.smartagri.entity.Farm;
import com.smartagri.entity.Field;
import com.smartagri.repository.FarmRepository;
import com.smartagri.repository.FieldRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/fields")
public class FieldController {

    private final FieldRepository fieldRepository;
    private final FarmRepository farmRepository;

    public FieldController(FieldRepository fieldRepository, FarmRepository farmRepository) {
        this.fieldRepository = fieldRepository;
        this.farmRepository = farmRepository;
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

    @GetMapping("/farm/{farmId}")
    public ResponseEntity<ApiResponse<List<FieldResponse>>> getFieldsByFarm(@PathVariable Long farmId) {
        List<Field> fields = fieldRepository.findByFarmId(farmId);
        List<FieldResponse> res = fields.stream().map(this::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Fields retrieved", res));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FieldResponse>> createField(@Valid @RequestBody FieldRequest req) {
        Farm farm = farmRepository.findById(req.getFarmId())
                .orElseThrow(() -> new IllegalArgumentException("Farm not found: " + req.getFarmId()));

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

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteField(@PathVariable Long id) {
        fieldRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Field deleted successfully", null));
    }
}
