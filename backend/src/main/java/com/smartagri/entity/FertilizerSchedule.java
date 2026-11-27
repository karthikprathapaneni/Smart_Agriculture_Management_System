package com.smartagri.entity;

import com.smartagri.enums.ScheduleStatus;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "fertilizer_schedules")
public class FertilizerSchedule extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocation_id", nullable = false)
    private CropAllocation cropAllocation;

    @Column(name = "fertilizer_name", nullable = false, length = 200)
    private String fertilizerName;

    @Column(name = "fertilizer_type", length = 100)
    private String fertilizerType;

    @Column(name = "quantity_kg", nullable = false)
    private Double quantityKg;

    @Column(name = "application_method", length = 100)
    private String applicationMethod;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ScheduleStatus status = ScheduleStatus.PENDING;

    @Column(name = "completed_date")
    private LocalDate completedDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public FertilizerSchedule() {}

    public CropAllocation getCropAllocation() { return cropAllocation; }
    public void setCropAllocation(CropAllocation cropAllocation) { this.cropAllocation = cropAllocation; }

    public String getFertilizerName() { return fertilizerName; }
    public void setFertilizerName(String fertilizerName) { this.fertilizerName = fertilizerName; }

    public String getFertilizerType() { return fertilizerType; }
    public void setFertilizerType(String fertilizerType) { this.fertilizerType = fertilizerType; }

    public Double getQuantityKg() { return quantityKg; }
    public void setQuantityKg(Double quantityKg) { this.quantityKg = quantityKg; }

    public String getApplicationMethod() { return applicationMethod; }
    public void setApplicationMethod(String applicationMethod) { this.applicationMethod = applicationMethod; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

    public ScheduleStatus getStatus() { return status; }
    public void setStatus(ScheduleStatus status) { this.status = status; }

    public LocalDate getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDate completedDate) { this.completedDate = completedDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
