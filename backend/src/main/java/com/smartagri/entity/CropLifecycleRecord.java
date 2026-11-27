package com.smartagri.entity;

import com.smartagri.enums.CropLifecycleStage;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "crop_lifecycle_records")
public class CropLifecycleRecord extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocation_id", nullable = false)
    private CropAllocation cropAllocation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private CropLifecycleStage stage;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "expected_end_date")
    private LocalDate expectedEndDate;

    @Column(name = "actual_end_date")
    private LocalDate actualEndDate;

    @Column(columnDefinition = "TEXT")
    private String observations;

    @Column(name = "is_completed", nullable = false)
    private boolean completed = false;

    public CropLifecycleRecord() {}

    public CropAllocation getCropAllocation() { return cropAllocation; }
    public void setCropAllocation(CropAllocation cropAllocation) { this.cropAllocation = cropAllocation; }

    public CropLifecycleStage getStage() { return stage; }
    public void setStage(CropLifecycleStage stage) { this.stage = stage; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getExpectedEndDate() { return expectedEndDate; }
    public void setExpectedEndDate(LocalDate expectedEndDate) { this.expectedEndDate = expectedEndDate; }

    public LocalDate getActualEndDate() { return actualEndDate; }
    public void setActualEndDate(LocalDate actualEndDate) { this.actualEndDate = actualEndDate; }

    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
}
