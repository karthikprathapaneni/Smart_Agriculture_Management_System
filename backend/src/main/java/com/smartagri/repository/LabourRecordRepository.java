package com.smartagri.repository;

import com.smartagri.entity.LabourRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LabourRecordRepository extends JpaRepository<LabourRecord, Long> {
    List<LabourRecord> findByActivityId(Long activityId);
    List<LabourRecord> findByWorkerId(Long workerId);
    List<LabourRecord> findByActivityFarmOwnerIdOrderByWorkDateDesc(Long ownerId);
    List<LabourRecord> findAllByOrderByWorkDateDesc();
}
