package com.smartagri.controller;

import com.smartagri.dto.request.FarmActivityRequest;
import com.smartagri.dto.request.TaskAssignmentRequest;
import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.FarmActivityResponse;
import com.smartagri.dto.response.TaskAssignmentResponse;
import com.smartagri.entity.*;
import com.smartagri.enums.ActivityStatus;
import com.smartagri.enums.NotificationType;
import com.smartagri.enums.TaskStatus;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.*;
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
@RequestMapping("/api/v1/activities")
public class ActivityController {

    private final FarmActivityRepository activityRepository;
    private final FarmRepository farmRepository;
    private final FieldRepository fieldRepository;
    private final TaskAssignmentRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public ActivityController(FarmActivityRepository activityRepository,
                              FarmRepository farmRepository,
                              FieldRepository fieldRepository,
                              TaskAssignmentRepository taskRepository,
                              UserRepository userRepository,
                              NotificationRepository notificationRepository) {
        this.activityRepository = activityRepository;
        this.farmRepository = farmRepository;
        this.fieldRepository = fieldRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    public static FarmActivityResponse toActivityResponse(FarmActivity act) {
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
        // Dynamically mark overdue if past scheduled date and still pending/in-progress
        if ((act.getStatus() == ActivityStatus.PENDING || act.getStatus() == ActivityStatus.IN_PROGRESS)
                && act.getScheduledDate() != null
                && act.getScheduledDate().isBefore(LocalDate.now())) {
            res.setStatus(ActivityStatus.OVERDUE);
        } else {
            res.setStatus(act.getStatus());
        }
        return res;
    }

    private TaskAssignmentResponse toTaskResponse(TaskAssignment task) {
        TaskAssignmentResponse res = new TaskAssignmentResponse();
        res.setId(task.getId());
        res.setActivityId(task.getActivity().getId());
        res.setActivityTitle(task.getActivity().getTitle());
        res.setActivityType(task.getActivity().getActivityType());
        res.setScheduledDate(task.getActivity().getScheduledDate());
        res.setPriority(task.getActivity().getPriority());
        res.setFarmName(task.getActivity().getFarm().getName());
        if (task.getActivity().getField() != null) {
            res.setFieldName(task.getActivity().getField().getFieldName());
        }
        res.setWorkerId(task.getWorker().getId());
        res.setWorkerName(task.getWorker().getFullName());
        res.setWorkerEmail(task.getWorker().getEmail());
        res.setAssignedDate(task.getAssignedDate());
        res.setInstructions(task.getInstructions());
        res.setStatus(task.getStatus());
        res.setCompletedDate(task.getCompletedDate());
        res.setWorkerNotes(task.getWorkerNotes());
        return res;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<FarmActivityResponse>>> getAllActivities(Authentication auth) {
        User user = currentUser(auth);
        List<FarmActivity> list = user.getRole() == UserRole.ADMIN
                ? activityRepository.findAllByOrderByScheduledDateDesc()
                : activityRepository.findByFarmOwnerIdOrderByScheduledDateDesc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Activities retrieved", list.stream().map(ActivityController::toActivityResponse).collect(Collectors.toList())));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FarmActivityResponse>> createActivity(@Valid @RequestBody FarmActivityRequest req, Authentication auth) {
        User user = currentUser(auth);
        Farm farm = farmRepository.findById(req.getFarmId()).orElseThrow(() -> new IllegalArgumentException("Farm not found"));
        if (user.getRole() != UserRole.ADMIN && !farm.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied to farm");
        }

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
        return ResponseEntity.ok(ApiResponse.ok("Activity created", toActivityResponse(saved)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FarmActivityResponse>> updateActivityStatus(@PathVariable Long id,
                                                                                @RequestParam ActivityStatus status,
                                                                                Authentication auth) {
        User user = currentUser(auth);
        FarmActivity act = activityRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Activity not found"));
        if (user.getRole() != UserRole.ADMIN && !act.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        act.setStatus(status);
        if (status == ActivityStatus.COMPLETED) {
            act.setCompletedDate(LocalDate.now());
        }
        return ResponseEntity.ok(ApiResponse.ok("Activity status updated", toActivityResponse(activityRepository.save(act))));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteActivity(@PathVariable Long id, Authentication auth) {
        User user = currentUser(auth);
        FarmActivity act = activityRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Activity not found"));
        if (user.getRole() != UserRole.ADMIN && !act.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        activityRepository.delete(act);
        return ResponseEntity.ok(ApiResponse.ok("Activity deleted", null));
    }

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<TaskAssignmentResponse>> assignTask(@PathVariable Long id,
                                                                        @Valid @RequestBody TaskAssignmentRequest req,
                                                                        Authentication auth) {
        User user = currentUser(auth);
        FarmActivity act = activityRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Activity not found"));
        if (user.getRole() != UserRole.ADMIN && !act.getFarm().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        User worker = userRepository.findById(req.getWorkerId()).orElseThrow(() -> new IllegalArgumentException("Worker not found"));
        if (worker.getRole() != UserRole.FARM_WORKER) {
            throw new IllegalArgumentException("Selected user is not a Farm Worker");
        }

        TaskAssignment task = new TaskAssignment();
        task.setActivity(act);
        task.setWorker(worker);
        task.setAssignedDate(LocalDate.now());
        task.setInstructions(req.getInstructions());
        task.setStatus(TaskStatus.ASSIGNED);

        TaskAssignment saved = taskRepository.save(task);

        if (act.getStatus() == ActivityStatus.PENDING) {
            act.setStatus(ActivityStatus.IN_PROGRESS);
            activityRepository.save(act);
        }

        Notification n = new Notification();
        n.setUser(worker);
        n.setTitle("New Task Assigned: " + act.getTitle());
        n.setMessage("Farm: " + act.getFarm().getName() + " | Scheduled: " + act.getScheduledDate()
                + (req.getInstructions() != null ? " | Instructions: " + req.getInstructions() : ""));
        n.setType(NotificationType.TASK_ASSIGNED);
        n.setRelatedEntityId(saved.getId());
        notificationRepository.save(n);

        return ResponseEntity.ok(ApiResponse.ok("Task assigned to worker", toTaskResponse(saved)));
    }

    @GetMapping("/tasks")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<TaskAssignmentResponse>>> getAllTasks(Authentication auth) {
        User user = currentUser(auth);
        List<TaskAssignment> tasks = user.getRole() == UserRole.ADMIN
                ? taskRepository.findAllByOrderByAssignedDateDesc()
                : taskRepository.findByActivityFarmOwnerIdOrderByAssignedDateDesc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Tasks retrieved", tasks.stream().map(this::toTaskResponse).collect(Collectors.toList())));
    }

    @GetMapping("/tasks/my-tasks")
    @PreAuthorize("hasAnyRole('FARM_WORKER', 'FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<TaskAssignmentResponse>>> getMyTasks(Authentication auth) {
        User user = currentUser(auth);
        List<TaskAssignment> tasks = taskRepository.findByWorkerIdOrderByAssignedDateDesc(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("My tasks retrieved", tasks.stream().map(this::toTaskResponse).collect(Collectors.toList())));
    }

    @GetMapping("/tasks/worker/{workerId}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN', 'FARM_WORKER')")
    public ResponseEntity<ApiResponse<List<TaskAssignmentResponse>>> getTasksByWorker(@PathVariable Long workerId, Authentication auth) {
        User user = currentUser(auth);
        if (user.getRole() == UserRole.FARM_WORKER && !user.getId().equals(workerId)) {
            throw new AccessDeniedException("Workers can only view their own tasks");
        }
        return ResponseEntity.ok(ApiResponse.ok("Worker tasks retrieved",
                taskRepository.findByWorkerIdOrderByAssignedDateDesc(workerId).stream().map(this::toTaskResponse).collect(Collectors.toList())));
    }

    @PatchMapping("/tasks/{taskId}/status")
    @PreAuthorize("hasAnyRole('FARM_WORKER', 'FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<TaskAssignmentResponse>> updateTaskStatus(@PathVariable Long taskId,
                                                                              @RequestParam TaskStatus status,
                                                                              @RequestParam(required = false) String notes,
                                                                              Authentication auth) {
        User user = currentUser(auth);
        TaskAssignment task = taskRepository.findById(taskId).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (user.getRole() == UserRole.FARM_WORKER && !task.getWorker().getId().equals(user.getId())) {
            throw new AccessDeniedException("You can only update your own assigned tasks");
        }

        task.setStatus(status);
        if (notes != null && !notes.isBlank()) {
            task.setWorkerNotes(notes);
        }
        if (status == TaskStatus.COMPLETED) {
            task.setCompletedDate(LocalDate.now());
        }
        TaskAssignment updated = taskRepository.save(task);

        // Auto-sync parent FarmActivity status & notify Farmer
        FarmActivity act = task.getActivity();
        if (status == TaskStatus.IN_PROGRESS && act.getStatus() == ActivityStatus.PENDING) {
            act.setStatus(ActivityStatus.IN_PROGRESS);
            activityRepository.save(act);
        } else if (status == TaskStatus.COMPLETED) {
            List<TaskAssignment> siblings = taskRepository.findByActivityId(act.getId());
            boolean allCompleted = siblings.stream().allMatch(t -> t.getStatus() == TaskStatus.COMPLETED);
            if (allCompleted) {
                act.setStatus(ActivityStatus.COMPLETED);
                act.setCompletedDate(LocalDate.now());
                activityRepository.save(act);
            }
            Notification n = new Notification();
            n.setUser(act.getFarm().getOwner());
            n.setTitle("Task Completed: " + act.getTitle());
            n.setMessage(task.getWorker().getFullName() + " marked task as completed."
                    + (notes != null && !notes.isBlank() ? " Notes: " + notes : ""));
            n.setType(NotificationType.SYSTEM);
            n.setRelatedEntityId(task.getId());
            notificationRepository.save(n);
        }

        return ResponseEntity.ok(ApiResponse.ok("Task status updated", toTaskResponse(updated)));
    }
}
