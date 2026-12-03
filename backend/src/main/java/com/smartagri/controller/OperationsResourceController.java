package com.smartagri.controller;

import com.smartagri.dto.request.EquipmentRequest;
import com.smartagri.dto.request.LabourRecordRequest;
import com.smartagri.dto.request.ResourceUsageRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.EquipmentResponse;
import com.smartagri.dto.response.LabourRecordResponse;
import com.smartagri.dto.response.ResourceUsageResponse;
import com.smartagri.entity.*;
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
@RequestMapping("/api/v1")
public class OperationsResourceController {

    private final EquipmentRepository equipmentRepository;
    private final LabourRecordRepository labourRepository;
    private final ResourceUsageRepository resourceRepository;
    private final FarmRepository farmRepository;
    private final FarmActivityRepository activityRepository;
    private final UserRepository userRepository;

    public OperationsResourceController(EquipmentRepository equipmentRepository,
                                        LabourRecordRepository labourRepository,
                                        ResourceUsageRepository resourceRepository,
                                        FarmRepository farmRepository,
                                        FarmActivityRepository activityRepository,
                                        UserRepository userRepository) {
        this.equipmentRepository = equipmentRepository;
        this.labourRepository = labourRepository;
        this.resourceRepository = resourceRepository;
        this.farmRepository = farmRepository;
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    private EquipmentResponse toEquipmentResponse(Equipment e) {
        EquipmentResponse r = new EquipmentResponse();
        r.setId(e.getId());
        r.setFarmId(e.getFarm().getId());
        r.setFarmName(e.getFarm().getName());
        r.setEquipmentName(e.getEquipmentName());
        r.setEquipmentType(e.getEquipmentType());
        r.setModelNumber(e.getModelNumber());
        r.setPurchaseDate(e.getPurchaseDate());
        r.setConditionState(e.getConditionState());
        r.setAvailable(e.isAvailable());
        r.setNotes(e.getNotes());
        return r;
    }

    private LabourRecordResponse toLabourResponse(LabourRecord l) {
        LabourRecordResponse r = new LabourRecordResponse();
        r.setId(l.getId());
        r.setWorkerId(l.getWorker().getId());
        r.setWorkerName(l.getWorker().getFullName());
        r.setActivityId(l.getActivity().getId());
        r.setActivityTitle(l.getActivity().getTitle());
        r.setFarmName(l.getActivity().getFarm().getName());
        r.setWorkDate(l.getWorkDate());
        r.setHoursWorked(l.getHoursWorked());
        r.setWageRatePerHour(l.getWageRatePerHour());
        if (l.getHoursWorked() != null && l.getWageRatePerHour() != null) {
            r.setTotalWage(l.getHoursWorked() * l.getWageRatePerHour());
        }
        r.setNotes(l.getNotes());
        return r;
    }

    private ResourceUsageResponse toResourceResponse(ResourceUsage u) {
        ResourceUsageResponse r = new ResourceUsageResponse();
        r.setId(u.getId());
        r.setActivityId(u.getActivity().getId());
        r.setActivityTitle(u.getActivity().getTitle());
        r.setFarmName(u.getActivity().getFarm().getName());
        r.setResourceType(u.getResourceType());
        r.setQuantity(u.getQuantity());
        r.setUnit(u.getUnit());
        r.setCostPerUnit(u.getCostPerUnit());
        if (u.getQuantity() != null && u.getCostPerUnit() != null) {
            r.setTotalCost(u.getQuantity() * u.getCostPerUnit());
        }
        r.setNotes(u.getNotes());
        r.setRecordedAt(u.getCreatedAt());
        return r;
    }

    // ---- EQUIPMENT ----
    @GetMapping("/equipment")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<EquipmentResponse>>> getEquipment(Authentication auth) {
        User user = currentUser(auth);
        List<Equipment> list = user.getRole() == UserRole.ADMIN
                ? equipmentRepository.findAll()
                : equipmentRepository.findByFarmOwnerId(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Equipment retrieved", list.stream().map(this::toEquipmentResponse).collect(Collectors.toList())));
    }

    @PostMapping("/equipment")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<EquipmentResponse>> createEquipment(@Valid @RequestBody EquipmentRequest req, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(req.getFarmId()).orElseThrow(() -> new IllegalArgumentException("Farm not found"));
        if (user.getRole() != UserRole.ADMIN && !farm.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        Equipment eq = new Equipment();
        eq.setFarm(farm);
        eq.setEquipmentName(req.getEquipmentName());
        eq.setEquipmentType(req.getEquipmentType());
        eq.setModelNumber(req.getModelNumber());
        eq.setPurchaseDate(req.getPurchaseDate());
        eq.setConditionState(req.getConditionState());
        eq.setAvailable(req.isAvailable());
        eq.setNotes(req.getNotes());
        return ResponseEntity.ok(ApiResponse.ok("Equipment added", toEquipmentResponse(equipmentRepository.save(eq))));
    }

    @PatchMapping("/equipment/{id}/toggle-availability")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<EquipmentResponse>> toggleEquipmentAvailability(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        Equipment eq = equipmentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Equipment not found"));
        if (user.getRole() != UserRole.ADMIN && !eq.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        eq.setAvailable(!eq.isAvailable());
        return ResponseEntity.ok(ApiResponse.ok("Equipment availability updated", toEquipmentResponse(equipmentRepository.save(eq))));
    }

    @DeleteMapping("/equipment/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteEquipment(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        Equipment eq = equipmentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Equipment not found"));
        if (user.getRole() != UserRole.ADMIN && !eq.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        equipmentRepository.delete(eq);
        return ResponseEntity.ok(ApiResponse.ok("Equipment deleted", null));
    }

    // ---- LABOUR ----
    @GetMapping("/labour")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LabourRecordResponse>>> getLabourRecords(Authentication auth) {
        User user = currentUser(auth);
        List<LabourRecord> list = user.getRole() == UserRole.ADMIN
                ? labourRepository.findAllByOrderByWorkDateDesc()
                : labourRepository.findByActivityFarmOwnerIdOrderByWorkDateDesc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Labour records retrieved", list.stream().map(this::toLabourResponse).collect(Collectors.toList())));
    }

    @PostMapping("/labour")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<LabourRecordResponse>> createLabourRecord(@Valid @RequestBody LabourRecordRequest req, Authentication auth) {
        User user = currentUser(auth);
        FarmActivity act = activityRepository.findById(req.getActivityId()).orElseThrow(() -> new IllegalArgumentException("Activity not found"));
        if (user.getRole() != UserRole.ADMIN && !act.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        User worker = userRepository.findById(req.getWorkerId()).orElseThrow(() -> new IllegalArgumentException("Worker not found"));

        LabourRecord lr = new LabourRecord();
        lr.setWorker(worker);
        lr.setActivity(act);
        lr.setWorkDate(req.getWorkDate());
        lr.setHoursWorked(req.getHoursWorked());
        lr.setWageRatePerHour(req.getWageRatePerHour());
        lr.setNotes(req.getNotes());
        return ResponseEntity.ok(ApiResponse.ok("Labour record logged", toLabourResponse(labourRepository.save(lr))));
    }

    @DeleteMapping("/labour/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteLabourRecord(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        LabourRecord lr = labourRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Labour record not found"));
        if (user.getRole() != UserRole.ADMIN && !lr.getActivity().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        labourRepository.delete(lr);
        return ResponseEntity.ok(ApiResponse.ok("Labour record deleted", null));
    }

    // ---- RESOURCE USAGE ----
    @GetMapping("/resources")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<ResourceUsageResponse>>> getResourceUsage(Authentication auth) {
        User user = currentUser(auth);
        List<ResourceUsage> list = user.getRole() == UserRole.ADMIN
                ? resourceRepository.findAll()
                : resourceRepository.findByActivityFarmOwnerId(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Resource usage retrieved", list.stream().map(this::toResourceResponse).collect(Collectors.toList())));
    }

    @PostMapping("/resources")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<ResourceUsageResponse>> createResourceUsage(@Valid @RequestBody ResourceUsageRequest req, Authentication auth) {
        User user = currentUser(auth);
        FarmActivity act = activityRepository.findById(req.getActivityId()).orElseThrow(() -> new IllegalArgumentException("Activity not found"));
        if (user.getRole() != UserRole.ADMIN && !act.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        ResourceUsage ru = new ResourceUsage();
        ru.setActivity(act);
        ru.setResourceType(req.getResourceType());
        ru.setQuantity(req.getQuantity());
        ru.setUnit(req.getUnit());
        ru.setCostPerUnit(req.getCostPerUnit());
        ru.setNotes(req.getNotes());
        return ResponseEntity.ok(ApiResponse.ok("Resource usage logged", toResourceResponse(resourceRepository.save(ru))));
    }

    @DeleteMapping("/resources/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteResourceUsage(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        ResourceUsage ru = resourceRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Resource usage not found"));
        if (user.getRole() != UserRole.ADMIN && !ru.getActivity().getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        resourceRepository.delete(ru);
        return ResponseEntity.ok(ApiResponse.ok("Resource usage deleted", null));
    }
}
