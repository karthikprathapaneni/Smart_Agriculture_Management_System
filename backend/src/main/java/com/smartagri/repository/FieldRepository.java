package com.smartagri.repository;

import com.smartagri.entity.Field;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FieldRepository extends JpaRepository<Field, Long> {
    List<Field> findByFarmId(Long farmId);
    List<Field> findByFarmOwnerId(Long ownerId);
}
