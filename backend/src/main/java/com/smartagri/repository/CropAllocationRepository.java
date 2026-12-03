package com.smartagri.repository;

import com.smartagri.entity.CropAllocation;
import com.smartagri.enums.AllocationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropAllocationRepository extends JpaRepository<CropAllocation, Long> {
    List<CropAllocation> findByFieldId(Long fieldId);
    List<CropAllocation> findByFieldFarmOwnerId(Long ownerId);
    List<CropAllocation> findByStatus(AllocationStatus status);
    boolean existsByFieldIdAndStatus(Long fieldId, AllocationStatus status);
}
