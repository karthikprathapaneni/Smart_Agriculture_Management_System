package com.smartagri.repository;

import com.smartagri.entity.ResourceUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResourceUsageRepository extends JpaRepository<ResourceUsage, Long> {
    List<ResourceUsage> findByActivityId(Long activityId);
    List<ResourceUsage> findByActivityFarmOwnerId(Long ownerId);
}
