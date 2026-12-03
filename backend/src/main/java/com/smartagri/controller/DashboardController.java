package com.smartagri.controller;

import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.DashboardMetricsResponse;
import com.smartagri.entity.*;
import com.smartagri.enums.*;
import com.smartagri.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final UserRepository userRepository;
    private final FarmRepository farmRepository;
    private final FieldRepository fieldRepository;
    private final CropAllocationRepository allocationRepository;
    private final FarmActivityRepository activityRepository;
    private final TaskAssignmentRepository taskRepository;
    private final IrrigationScheduleRepository irrigationRepository;
    private final HarvestRecordRepository harvestRepository;
    private final CropLifecycleRecordRepository lifecycleRepository;
    private final ResourceUsageRepository resourceUsageRepository;

    public DashboardController(UserRepository userRepository,
                               FarmRepository farmRepository,
                               FieldRepository fieldRepository,
                               CropAllocationRepository allocationRepository,
                               FarmActivityRepository activityRepository,
                               TaskAssignmentRepository taskRepository,
                               IrrigationScheduleRepository irrigationRepository,
                               HarvestRecordRepository harvestRepository,
                               CropLifecycleRecordRepository lifecycleRepository,
                               ResourceUsageRepository resourceUsageRepository) {
        this.userRepository = userRepository;
        this.farmRepository = farmRepository;
        this.fieldRepository = fieldRepository;
        this.allocationRepository = allocationRepository;
        this.activityRepository = activityRepository;
        this.taskRepository = taskRepository;
        this.irrigationRepository = irrigationRepository;
        this.harvestRepository = harvestRepository;
        this.lifecycleRepository = lifecycleRepository;
        this.resourceUsageRepository = resourceUsageRepository;
    }

    @GetMapping("/metrics")
    public ResponseEntity<ApiResponse<DashboardMetricsResponse>> getMetrics(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        DashboardMetricsResponse m = new DashboardMetricsResponse();

        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        boolean isWorker = user.getRole() == UserRole.FARM_WORKER;

        if (isWorker) {
            List<TaskAssignment> myTasks = taskRepository.findByWorkerIdOrderByAssignedDateDesc(user.getId());
            long pendingOrAssigned = myTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.ASSIGNED || t.getStatus() == TaskStatus.IN_PROGRESS)
                    .count();
            m.setPendingTasks(pendingOrAssigned);
            m.setOngoingActivities(myTasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count());

            Map<String, Long> taskDist = new LinkedHashMap<>();
            for (TaskStatus s : TaskStatus.values()) {
                taskDist.put(s.name(), myTasks.stream().filter(t -> t.getStatus() == s).count());
            }
            m.setTaskStatusDistribution(taskDist);
            m.setCropLifecycleDistribution(Collections.emptyMap());
            m.setResourceConsumption(Collections.emptyMap());
            m.setRecentActivities(Collections.emptyList());
            m.setRecentHarvests(Collections.emptyList());
            m.setUpcomingIrrigationList(Collections.emptyList());
            return ResponseEntity.ok(ApiResponse.ok("Worker dashboard metrics loaded", m));
        }

        List<Farm> farms = isAdmin ? farmRepository.findAll() : farmRepository.findByOwnerId(user.getId());
        List<Field> fields = isAdmin ? fieldRepository.findAll() : fieldRepository.findByFarmOwnerId(user.getId());
        List<CropAllocation> allocations = isAdmin ? allocationRepository.findAll() : allocationRepository.findByFieldFarmOwnerId(user.getId());
        List<FarmActivity> activities = isAdmin ? activityRepository.findAllByOrderByScheduledDateDesc() : activityRepository.findByFarmOwnerIdOrderByScheduledDateDesc(user.getId());
        List<TaskAssignment> tasks = isAdmin ? taskRepository.findAllByOrderByAssignedDateDesc() : taskRepository.findByActivityFarmOwnerIdOrderByAssignedDateDesc(user.getId());
        List<IrrigationSchedule> irrigations = isAdmin ? irrigationRepository.findAllByOrderByScheduledDateAsc() : irrigationRepository.findByCropAllocationFieldFarmOwnerIdOrderByScheduledDateAsc(user.getId());
        List<HarvestRecord> harvests = isAdmin ? harvestRepository.findAllByOrderByHarvestDateDesc() : harvestRepository.findByCropAllocationFieldFarmOwnerIdOrderByHarvestDateDesc(user.getId());
        List<ResourceUsage> resources = isAdmin ? resourceUsageRepository.findAll() : resourceUsageRepository.findByActivityFarmOwnerId(user.getId());

        m.setTotalFarms(farms.size());
        m.setTotalAreaHectares(farms.stream().mapToDouble(f -> f.getTotalAreaHectares() != null ? f.getTotalAreaHectares() : 0.0).sum());
        m.setTotalFields(fields.size());

        List<CropAllocation> activeAllocations = allocations.stream()
                .filter(a -> a.getStatus() == AllocationStatus.ACTIVE)
                .collect(Collectors.toList());
        m.setActiveCrops(activeAllocations.size());

        LocalDate today = LocalDate.now();
        long ongoing = activities.stream()
                .filter(a -> a.getStatus() == ActivityStatus.IN_PROGRESS || a.getStatus() == ActivityStatus.PENDING)
                .count();
        long overdue = activities.stream()
                .filter(a -> a.getStatus() == ActivityStatus.OVERDUE
                        || ((a.getStatus() == ActivityStatus.PENDING || a.getStatus() == ActivityStatus.IN_PROGRESS)
                        && a.getScheduledDate() != null && a.getScheduledDate().isBefore(today)))
                .count();
        m.setOngoingActivities(ongoing);
        m.setOverdueActivities(overdue);

        long pendingTasksCount = tasks.stream()
                .filter(t -> t.getStatus() == TaskStatus.ASSIGNED || t.getStatus() == TaskStatus.IN_PROGRESS)
                .count();
        m.setPendingTasks(pendingTasksCount);

        List<IrrigationSchedule> pendingIrrigations = irrigations.stream()
                .filter(i -> i.getStatus() == ScheduleStatus.PENDING)
                .collect(Collectors.toList());
        m.setUpcomingIrrigations(pendingIrrigations.size());

        double totalHarvest = harvests.stream().mapToDouble(h -> h.getQuantityKg() != null ? h.getQuantityKg() : 0.0).sum();
        double totalHarvestVal = harvests.stream()
                .mapToDouble(h -> (h.getQuantityKg() != null && h.getMarketPricePerKg() != null)
                        ? h.getQuantityKg() * h.getMarketPricePerKg()
                        : 0.0)
                .sum();
        m.setTotalHarvestKg(totalHarvest);
        m.setTotalHarvestValue(totalHarvestVal);

        if (isAdmin) {
            List<User> allUsers = userRepository.findAll();
            m.setTotalUsers(allUsers.size());
            m.setActiveUsers(allUsers.stream().filter(User::isActive).count());
        }

        // Crop Lifecycle distribution from DB
        Map<String, Long> lifecycleDist = new LinkedHashMap<>();
        for (CropAllocation a : activeAllocations) {
            List<CropLifecycleRecord> records = lifecycleRepository.findByCropAllocationIdOrderByStartDateAsc(a.getId());
            String stage = records.isEmpty() ? CropLifecycleStage.LAND_PREPARATION.name() : records.get(records.size() - 1).getStage().name();
            lifecycleDist.put(stage, lifecycleDist.getOrDefault(stage, 0L) + 1);
        }
        m.setCropLifecycleDistribution(lifecycleDist);

        // Task status distribution from DB
        Map<String, Long> taskDist = new LinkedHashMap<>();
        for (TaskStatus s : TaskStatus.values()) {
            taskDist.put(s.name(), tasks.stream().filter(t -> t.getStatus() == s).count());
        }
        m.setTaskStatusDistribution(taskDist);

        // Resource consumption aggregated directly from ResourceUsage DB records
        Map<String, Double> resMap = new LinkedHashMap<>();
        for (ResourceUsage ru : resources) {
            String key = ru.getResourceType().name();
            resMap.put(key, resMap.getOrDefault(key, 0.0) + (ru.getQuantity() != null ? ru.getQuantity() : 0.0));
        }
        m.setResourceConsumption(resMap);

        // Recent activities (top 6)
        m.setRecentActivities(activities.stream().limit(6).map(ActivityController::toActivityResponse).collect(Collectors.toList()));
        // Recent harvests (top 6)
        m.setRecentHarvests(harvests.stream().limit(6).map(HarvestController::toResponse).collect(Collectors.toList()));
        // Upcoming irrigations (top 5)
        m.setUpcomingIrrigationList(pendingIrrigations.stream().limit(5).map(ScheduleController::toIrrigationResponse).collect(Collectors.toList()));

        return ResponseEntity.ok(ApiResponse.ok("Dashboard metrics calculated from database", m));
    }
}
