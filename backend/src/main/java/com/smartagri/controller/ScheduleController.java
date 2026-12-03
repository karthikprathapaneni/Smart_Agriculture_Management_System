package com.smartagri.controller;

import com.smartagri.dto.request.FertilizerScheduleRequest;
import com.smartagri.dto.request.IrrigationScheduleRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FertilizerScheduleResponse;
import com.smartagri.dto.response.IrrigationScheduleResponse;
import com.smartagri.entity.CropAllocation;
import com.smartagri.entity.FertilizerSchedule;
import com.smartagri.entity.IrrigationSchedule;
import com.smartagri.entity.User;
import com.smartagri.enums.ScheduleStatus;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.CropAllocationRepository;
import com.smartagri.repository.FertilizerScheduleRepository;
import com.smartagri.repository.IrrigationScheduleRepository;
import com.smartagri.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/schedules")
public class ScheduleController {

    private final IrrigationScheduleRepository irrigationRepository;
    private final FertilizerScheduleRepository fertilizerRepository;
    private final CropAllocationRepository allocationRepository;
    private final UserRepository userRepository;

    public ScheduleController(IrrigationScheduleRepository irrigationRepository,
                              FertilizerScheduleRepository fertilizerRepository,
                              CropAllocationRepository allocationRepository,
                              UserRepository userRepository) {
        this.irrigationRepository = irrigationRepository;
        this.fertilizerRepository = fertilizerRepository;
        this.allocationRepository = allocationRepository;
        this.userRepository = userRepository;
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    public static IrrigationScheduleResponse toIrrigationResponse(IrrigationSchedule s) {
        IrrigationScheduleResponse r = new IrrigationScheduleResponse();
        r.setId(s.getId());
        r.setAllocationId(s.getCropAllocation().getId());
        r.setCropName(s.getCropAllocation().getCrop().getCropName());
        r.setFieldName(s.getCropAllocation().getField().getFieldName());
        r.setFarmName(s.getCropAllocation().getField().getFarm().getName());
        r.setScheduledDate(s.getScheduledDate());
        r.setDurationMinutes(s.getDurationMinutes());
        r.setWaterVolumeLitres(s.getWaterVolumeLitres());
        r.setIrrigationMethod(s.getIrrigationMethod());
        r.setStatus(s.getStatus());
        r.setCompletedDate(s.getCompletedDate());
        r.setNotes(s.getNotes());
        return r;
    }

    public static FertilizerScheduleResponse toFertilizerResponse(FertilizerSchedule s) {
        FertilizerScheduleResponse r = new FertilizerScheduleResponse();
        r.setId(s.getId());
        r.setAllocationId(s.getCropAllocation().getId());
        r.setCropName(s.getCropAllocation().getCrop().getCropName());
        r.setFieldName(s.getCropAllocation().getField().getFieldName());
        r.setFarmName(s.getCropAllocation().getField().getFarm().getName());
        r.setFertilizerName(s.getFertilizerName());
        r.setFertilizerType(s.getFertilizerType());
        r.setQuantityKg(s.getQuantityKg());
        r.setApplicationMethod(s.getApplicationMethod());
        r.setScheduledDate(s.getScheduledDate());
        r.setStatus(s.getStatus());
        r.setCompletedDate(s.getCompletedDate());
        r.setNotes(s.getNotes());
        return r;
    }

    // ---- IRRIGATION ----
    @GetMapping("/irrigation")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<IrrigationScheduleResponse>>> getIrrigationSchedules(Authentication auth) {
        User user = currentUser(auth);
        List<IrrigationSchedule> list = user.getRole() == UserRole.ADMIN
                ? irrigationRepository.findAllByOrderByScheduledDateAsc()
                : irrigationRepository.findByCropAllocationFieldFarmOwnerIdOrderByScheduledDateAsc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Irrigation schedules retrieved",
                list.stream().map(ScheduleController::toIrrigationResponse).collect(Collectors.toList())));
    }

    @PostMapping("/irrigation")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<IrrigationScheduleResponse>> createIrrigation(@Valid @RequestBody IrrigationScheduleRequest req, Authentication auth) {
        User user = currentUser(auth);
        CropAllocation alloc = allocationRepository.findById(req.getAllocationId())
                .orElseThrow(() -> new IllegalArgumentException("Crop allocation not found"));
        if (user.getRole() != UserRole.ADMIN && !alloc.getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        IrrigationSchedule s = new IrrigationSchedule();
        s.setCropAllocation(alloc);
        s.setScheduledDate(req.getScheduledDate());
        s.setDurationMinutes(req.getDurationMinutes());
        s.setWaterVolumeLitres(req.getWaterVolumeLitres());
        s.setIrrigationMethod(req.getIrrigationMethod());
        s.setStatus(ScheduleStatus.PENDING);
        s.setNotes(req.getNotes());
        return ResponseEntity.ok(ApiResponse.ok("Irrigation scheduled", toIrrigationResponse(irrigationRepository.save(s))));
    }

    @PatchMapping("/irrigation/{id}/status")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<IrrigationScheduleResponse>> updateIrrigationStatus(@PathVariable Long id, @RequestParam ScheduleStatus status, Authentication auth) {
        User user = currentUser(auth);
        IrrigationSchedule s = irrigationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Schedule not found"));
        if (user.getRole() != UserRole.ADMIN && !s.getCropAllocation().getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        s.setStatus(status);
        if (status == ScheduleStatus.COMPLETED) {
            s.setCompletedDate(LocalDate.now());
        }
        return ResponseEntity.ok(ApiResponse.ok("Irrigation status updated", toIrrigationResponse(irrigationRepository.save(s))));
    }

    @DeleteMapping("/irrigation/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteIrrigation(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        IrrigationSchedule s = irrigationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Schedule not found"));
        if (user.getRole() != UserRole.ADMIN && !s.getCropAllocation().getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        irrigationRepository.delete(s);
        return ResponseEntity.ok(ApiResponse.ok("Irrigation schedule deleted", null));
    }

    // ---- FERTILIZER ----
    @GetMapping("/fertilizer")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<FertilizerScheduleResponse>>> getFertilizerSchedules(Authentication auth) {
        User user = currentUser(auth);
        List<FertilizerSchedule> list = user.getRole() == UserRole.ADMIN
                ? fertilizerRepository.findAllByOrderByScheduledDateAsc()
                : fertilizerRepository.findByCropAllocationFieldFarmOwnerIdOrderByScheduledDateAsc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Fertilizer schedules retrieved",
                list.stream().map(ScheduleController::toFertilizerResponse).collect(Collectors.toList())));
    }

    @PostMapping("/fertilizer")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FertilizerScheduleResponse>> createFertilizer(@Valid @RequestBody FertilizerScheduleRequest req, Authentication auth) {
        User user = currentUser(auth);
        CropAllocation alloc = allocationRepository.findById(req.getAllocationId())
                .orElseThrow(() -> new IllegalArgumentException("Crop allocation not found"));
        if (user.getRole() != UserRole.ADMIN && !alloc.getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        FertilizerSchedule s = new FertilizerSchedule();
        s.setCropAllocation(alloc);
        s.setFertilizerName(req.getFertilizerName());
        s.setFertilizerType(req.getFertilizerType());
        s.setQuantityKg(req.getQuantityKg());
        s.setApplicationMethod(req.getApplicationMethod());
        s.setScheduledDate(req.getScheduledDate());
        s.setStatus(ScheduleStatus.PENDING);
        s.setNotes(req.getNotes());
        return ResponseEntity.ok(ApiResponse.ok("Fertilizer scheduled", toFertilizerResponse(fertilizerRepository.save(s))));
    }

    @PatchMapping("/fertilizer/{id}/status")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FertilizerScheduleResponse>> updateFertilizerStatus(@PathVariable Long id, @RequestParam ScheduleStatus status, Authentication auth) {
        User user = currentUser(auth);
        FertilizerSchedule s = fertilizerRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Schedule not found"));
        if (user.getRole() != UserRole.ADMIN && !s.getCropAllocation().getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        s.setStatus(status);
        if (status == ScheduleStatus.COMPLETED) {
            s.setCompletedDate(LocalDate.now());
        }
        return ResponseEntity.ok(ApiResponse.ok("Fertilizer status updated", toFertilizerResponse(fertilizerRepository.save(s))));
    }

    @DeleteMapping("/fertilizer/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteFertilizer(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        FertilizerSchedule s = fertilizerRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Schedule not found"));
        if (user.getRole() != UserRole.ADMIN && !s.getCropAllocation().getField().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        fertilizerRepository.delete(s);
        return ResponseEntity.ok(ApiResponse.ok("Fertilizer schedule deleted", null));
    }
}
