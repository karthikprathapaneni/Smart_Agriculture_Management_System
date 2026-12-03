package com.smartagri.repository;

import com.smartagri.entity.FertilizerSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FertilizerScheduleRepository extends JpaRepository<FertilizerSchedule, Long> {
    List<FertilizerSchedule> findByCropAllocationId(Long allocationId);
    List<FertilizerSchedule> findByCropAllocationFieldFarmOwnerIdOrderByScheduledDateAsc(Long ownerId);
    List<FertilizerSchedule> findAllByOrderByScheduledDateAsc();
}
