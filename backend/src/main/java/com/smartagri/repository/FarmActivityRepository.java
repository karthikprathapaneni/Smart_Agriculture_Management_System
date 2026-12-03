package com.smartagri.repository;

import com.smartagri.entity.FarmActivity;
import com.smartagri.enums.ActivityStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FarmActivityRepository extends JpaRepository<FarmActivity, Long> {
    List<FarmActivity> findByFarmId(Long farmId);
    List<FarmActivity> findByFarmOwnerIdOrderByScheduledDateDesc(Long ownerId);
    List<FarmActivity> findAllByOrderByScheduledDateDesc();
    List<FarmActivity> findByStatus(ActivityStatus status);
}
