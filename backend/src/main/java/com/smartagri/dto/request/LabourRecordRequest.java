package com.smartagri.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public class LabourRecordRequest {
    @NotNull(message = "Worker ID is required")
    private Long workerId;
    @NotNull(message = "Activity ID is required")
    private Long activityId;
    @NotNull(message = "Work date is required")
    private LocalDate workDate;
    @NotNull(message = "Hours worked is required")
    @Positive(message = "Hours worked must be positive")
    private Double hoursWorked;
    @Positive(message = "Wage rate must be positive")
    private Double wageRatePerHour;
    private String notes;

    public LabourRecordRequest() {}

    public Long getWorkerId() { return workerId; }
    public void setWorkerId(Long workerId) { this.workerId = workerId; }
    public Long getActivityId() { return activityId; }
    public void setActivityId(Long activityId) { this.activityId = activityId; }
    public LocalDate getWorkDate() { return workDate; }
    public void setWorkDate(LocalDate workDate) { this.workDate = workDate; }
    public Double getHoursWorked() { return hoursWorked; }
    public void setHoursWorked(Double hoursWorked) { this.hoursWorked = hoursWorked; }
    public Double getWageRatePerHour() { return wageRatePerHour; }
    public void setWageRatePerHour(Double wageRatePerHour) { this.wageRatePerHour = wageRatePerHour; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
