package com.smartagri.entity;

import com.smartagri.enums.ScheduleStatus;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "irrigation_schedules")
public class IrrigationSchedule extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocation_id", nullable = false)
    private CropAllocation cropAllocation;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "water_volume_litres")
    private Double waterVolumeLitres;

    @Column(name = "irrigation_method", length = 100)
    private String irrigationMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ScheduleStatus status = ScheduleStatus.PENDING;

    @Column(name = "completed_date")
    private LocalDate completedDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public IrrigationSchedule() {}

    public CropAllocation getCropAllocation() { return cropAllocation; }
    public void setCropAllocation(CropAllocation cropAllocation) { this.cropAllocation = cropAllocation; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public Double getWaterVolumeLitres() { return waterVolumeLitres; }
    public void setWaterVolumeLitres(Double waterVolumeLitres) { this.waterVolumeLitres = waterVolumeLitres; }

    public String getIrrigationMethod() { return irrigationMethod; }
    public void setIrrigationMethod(String irrigationMethod) { this.irrigationMethod = irrigationMethod; }

    public ScheduleStatus getStatus() { return status; }
    public void setStatus(ScheduleStatus status) { this.status = status; }

    public LocalDate getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDate completedDate) { this.completedDate = completedDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
