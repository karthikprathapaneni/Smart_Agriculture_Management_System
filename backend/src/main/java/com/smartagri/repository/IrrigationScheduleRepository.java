package com.smartagri.repository;

import com.smartagri.entity.IrrigationSchedule;
import com.smartagri.enums.ScheduleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IrrigationScheduleRepository extends JpaRepository<IrrigationSchedule, Long> {
    List<IrrigationSchedule> findByCropAllocationId(Long allocationId);
    List<IrrigationSchedule> findByCropAllocationFieldFarmOwnerIdOrderByScheduledDateAsc(Long ownerId);
    List<IrrigationSchedule> findAllByOrderByScheduledDateAsc();
    long countByStatus(ScheduleStatus status);
}
