package com.smartagri.controller;

import com.smartagri.dto.request.FarmActivityRequest;
import com.smartagri.dto.request.TaskAssignmentRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FarmActivityResponse;
import com.smartagri.entity.*;
import com.smartagri.enums.ActivityStatus;
import com.smartagri.enums.TaskStatus;
import com.smartagri.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/activities")
public class ActivityController {

    private final FarmActivityRepository activityRepository;
    private final FarmRepository farmRepository;
    private final FieldRepository fieldRepository;
    private final TaskAssignmentRepository taskRepository;
    private final UserRepository userRepository;

    public ActivityController(FarmActivityRepository activityRepository,
                              FarmRepository farmRepository,
                              FieldRepository fieldRepository,
                              TaskAssignmentRepository taskRepository,
                              UserRepository userRepository) {
        this.activityRepository = activityRepository;
        this.farmRepository = farmRepository;
        this.fieldRepository = fieldRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    private FarmActivityResponse toResponse(FarmActivity act) {
        FarmActivityResponse res = new FarmActivityResponse();
        res.setId(act.getId());
        res.setFarmId(act.getFarm().getId());
        res.setFarmName(act.getFarm().getName());
        if (act.getField() != null) {
            res.setFieldId(act.getField().getId());
            res.setFieldName(act.getField().getFieldName());
        }
        res.setTitle(act.getTitle());
        res.setDescription(act.getDescription());
        res.setActivityType(act.getActivityType());
        res.setScheduledDate(act.getScheduledDate());
        res.setCompletedDate(act.getCompletedDate());
        res.setPriority(act.getPriority());
        res.setStatus(act.getStatus());
        return res;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FarmActivityResponse>>> getAllActivities() {
        List<FarmActivity> list = activityRepository.findAll();
        List<FarmActivityResponse> res = list.stream().map(this::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Activities retrieved", res));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FarmActivityResponse>> createActivity(@Valid @RequestBody FarmActivityRequest req) {
        Farm farm = farmRepository.findById(req.getFarmId()).orElseThrow();
        FarmActivity act = new FarmActivity();
        act.setFarm(farm);
        if (req.getFieldId() != null) {
            Field field = fieldRepository.findById(req.getFieldId()).orElse(null);
            act.setField(field);
        }
        act.setTitle(req.getTitle());
        act.setDescription(req.getDescription());
        act.setActivityType(req.getActivityType());
        act.setScheduledDate(req.getScheduledDate());
        act.setPriority(req.getPriority());
        act.setStatus(ActivityStatus.PENDING);

        FarmActivity saved = activityRepository.save(act);
        return ResponseEntity.ok(ApiResponse.ok("Activity created", toResponse(saved)));
    }

    @PostMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<Void>> assignTask(@PathVariable Long id, @Valid @RequestBody TaskAssignmentRequest req) {
        FarmActivity act = activityRepository.findById(id).orElseThrow();
        User worker = userRepository.findById(req.getWorkerId()).orElseThrow();

        TaskAssignment task = new TaskAssignment();
        task.setActivity(act);
        task.setWorker(worker);
        task.setAssignedDate(LocalDate.now());
        task.setInstructions(req.getInstructions());
        task.setStatus(TaskStatus.ASSIGNED);

        taskRepository.save(task);

        act.setStatus(ActivityStatus.IN_PROGRESS);
        activityRepository.save(act);

        return ResponseEntity.ok(ApiResponse.ok("Task assigned to worker", null));
    }
}
