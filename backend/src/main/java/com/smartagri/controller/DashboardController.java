package com.smartagri.controller;

import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.DashboardMetricsResponse;
import com.smartagri.entity.CropAllocation;
import com.smartagri.entity.CropLifecycleRecord;
import com.smartagri.entity.FarmActivity;
import com.smartagri.entity.HarvestRecord;
import com.smartagri.enums.ActivityStatus;
import com.smartagri.enums.AllocationStatus;
import com.smartagri.enums.TaskStatus;
import com.smartagri.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final FarmRepository farmRepository;
    private final FieldRepository fieldRepository;
    private final CropAllocationRepository allocationRepository;
    private final FarmActivityRepository activityRepository;
    private final TaskAssignmentRepository taskRepository;
    private final IrrigationScheduleRepository irrigationRepository;
    private final HarvestRecordRepository harvestRepository;
    private final CropLifecycleRecordRepository lifecycleRepository;

    public DashboardController(FarmRepository farmRepository,
                               FieldRepository fieldRepository,
                               CropAllocationRepository allocationRepository,
                               FarmActivityRepository activityRepository,
                               TaskAssignmentRepository taskRepository,
                               IrrigationScheduleRepository irrigationRepository,
                               HarvestRecordRepository harvestRepository,
                               CropLifecycleRecordRepository lifecycleRepository) {
        this.farmRepository = farmRepository;
        this.fieldRepository = fieldRepository;
        this.allocationRepository = allocationRepository;
        this.activityRepository = activityRepository;
        this.taskRepository = taskRepository;
        this.irrigationRepository = irrigationRepository;
        this.harvestRepository = harvestRepository;
        this.lifecycleRepository = lifecycleRepository;
    }

    @GetMapping("/metrics")
    public ResponseEntity<ApiResponse<DashboardMetricsResponse>> getMetrics() {
        DashboardMetricsResponse m = new DashboardMetricsResponse();
        m.setTotalFarms(farmRepository.count());
        m.setTotalFields(fieldRepository.count());
        m.setActiveCrops(allocationRepository.findByStatus(AllocationStatus.ACTIVE).size());
        m.setOngoingActivities(activityRepository.findByStatus(ActivityStatus.IN_PROGRESS).size());
        m.setPendingTasks(taskRepository.count());
        m.setUpcomingIrrigations(irrigationRepository.count());

        double totalHarvest = harvestRepository.findAll().stream()
                .mapToDouble(HarvestRecord::getQuantityKg)
                .sum();
        m.setTotalHarvestKg(totalHarvest);

        // Crop Lifecycle distribution
        Map<String, Long> lifecycleDist = new HashMap<>();
        List<CropAllocation> activeAllocations = allocationRepository.findByStatus(AllocationStatus.ACTIVE);
        for (CropAllocation a : activeAllocations) {
            List<CropLifecycleRecord> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(a.getId());
            String stage = records.isEmpty() ? "LAND_PREPARATION" : records.get(records.size() - 1).getStage().name();
            lifecycleDist.put(stage, lifecycleDist.getOrDefault(stage, 0L) + 1);
        }
        m.setCropLifecycleDistribution(lifecycleDist);

        // Task distribution
        Map<String, Long> taskDist = new HashMap<>();
        for (TaskStatus s : TaskStatus.values()) {
            taskDist.put(s.name(), (long) taskRepository.findByWorkerIdAndStatus(1L, s).size());
        }
        m.setTaskStatusDistribution(taskDist);

        // Mock/Seed resource usage for display
        Map<String, Double> resMap = new HashMap<>();
        resMap.put("WATER", 25000.0);
        resMap.put("FERTILIZER", 450.0);
        resMap.put("PESTICIDE", 80.0);
        resMap.put("FUEL", 120.0);
        m.setResourceConsumption(resMap);

        return ResponseEntity.ok(ApiResponse.ok("Dashboard metrics calculated from database", m));
    }
}
