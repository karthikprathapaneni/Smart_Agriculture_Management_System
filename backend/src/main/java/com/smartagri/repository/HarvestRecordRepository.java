package com.smartagri.repository;

import com.smartagri.entity.HarvestRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HarvestRecordRepository extends JpaRepository<HarvestRecord, Long> {
    List<HarvestRecord> findByCropAllocationId(Long allocationId);
}
