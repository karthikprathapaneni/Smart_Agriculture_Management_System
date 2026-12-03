package com.smartagri.dto.response;

import java.time.LocalDate;

public class LabourRecordResponse {
    private Long id;
    private Long workerId;
    private String workerName;
    private Long activityId;
    private String activityTitle;
    private String farmName;
    private LocalDate workDate;
    private Double hoursWorked;
    private Double wageRatePerHour;
    private Double totalWage;
    private String notes;

    public LabourRecordResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getWorkerId() { return workerId; }
    public void setWorkerId(Long workerId) { this.workerId = workerId; }
    public String getWorkerName() { return workerName; }
    public void setWorkerName(String workerName) { this.workerName = workerName; }
    public Long getActivityId() { return activityId; }
    public void setActivityId(Long activityId) { this.activityId = activityId; }
    public String getActivityTitle() { return activityTitle; }
    public void setActivityTitle(String activityTitle) { this.activityTitle = activityTitle; }
    public String getFarmName() { return farmName; }
    public void setFarmName(String farmName) { this.farmName = farmName; }
    public LocalDate getWorkDate() { return workDate; }
    public void setWorkDate(LocalDate workDate) { this.workDate = workDate; }
    public Double getHoursWorked() { return hoursWorked; }
    public void setHoursWorked(Double hoursWorked) { this.hoursWorked = hoursWorked; }
    public Double getWageRatePerHour() { return wageRatePerHour; }
    public void setWageRatePerHour(Double wageRatePerHour) { this.wageRatePerHour = wageRatePerHour; }
    public Double getTotalWage() { return totalWage; }
    public void setTotalWage(Double totalWage) { this.totalWage = totalWage; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
