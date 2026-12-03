package com.smartagri.dto.response;

import com.smartagri.enums.ScheduleStatus;
import java.time.LocalDate;

public class IrrigationScheduleResponse {
    private Long id;
    private Long allocationId;
    private String cropName;
    private String fieldName;
    private String farmName;
    private LocalDate scheduledDate;
    private Integer durationMinutes;
    private Double waterVolumeLitres;
    private String irrigationMethod;
    private ScheduleStatus status;
    private LocalDate completedDate;
    private String notes;

    public IrrigationScheduleResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }
    public String getFarmName() { return farmName; }
    public void setFarmName(String farmName) { this.farmName = farmName; }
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
