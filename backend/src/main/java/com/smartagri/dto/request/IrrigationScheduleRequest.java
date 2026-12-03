package com.smartagri.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public class IrrigationScheduleRequest {
    @NotNull(message = "Allocation ID is required")
    private Long allocationId;
    @NotNull(message = "Scheduled date is required")
    private LocalDate scheduledDate;
    @Positive(message = "Duration must be positive")
    private Integer durationMinutes;
    @Positive(message = "Water volume must be positive")
    private Double waterVolumeLitres;
    private String irrigationMethod;
    private String notes;

    public IrrigationScheduleRequest() {}

    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }
    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public Double getWaterVolumeLitres() { return waterVolumeLitres; }
    public void setWaterVolumeLitres(Double waterVolumeLitres) { this.waterVolumeLitres = waterVolumeLitres; }
    public String getIrrigationMethod() { return irrigationMethod; }
    public void setIrrigationMethod(String irrigationMethod) { this.irrigationMethod = irrigationMethod; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
