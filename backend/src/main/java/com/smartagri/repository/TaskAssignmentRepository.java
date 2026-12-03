package com.smartagri.repository;

import com.smartagri.entity.TaskAssignment;
import com.smartagri.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskAssignmentRepository extends JpaRepository<TaskAssignment, Long> {
    List<TaskAssignment> findByWorkerIdOrderByAssignedDateDesc(Long workerId);
    List<TaskAssignment> findByActivityId(Long activityId);
    List<TaskAssignment> findByActivityFarmOwnerIdOrderByAssignedDateDesc(Long ownerId);
    List<TaskAssignment> findAllByOrderByAssignedDateDesc();
    List<TaskAssignment> findByWorkerIdAndStatus(Long workerId, TaskStatus status);
}
