package com.smartagri.repository;

import com.smartagri.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    List<Equipment> findByFarmId(Long farmId);
    List<Equipment> findByFarmOwnerId(Long ownerId);
}
