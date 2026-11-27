package com.smartagri.repository;

import com.smartagri.entity.CropLifecycleRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropLifecycleRecordRepository extends JpaRepository<CropLifecycleRecord, Long> {
    List<CropLifecycleRecord> findByCropAllocationIdOrderByStartDateAsc(Long allocationId);
}
