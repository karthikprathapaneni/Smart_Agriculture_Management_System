package com.smartagri.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "labour_records")
public class LabourRecord extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private User worker;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id", nullable = false)
    private FarmActivity activity;

    @Column(name = "work_date", nullable = false)
    private LocalDate workDate;

    @Column(name = "hours_worked", nullable = false)
    private Double hoursWorked;

    @Column(name = "wage_rate_per_hour")
    private Double wageRatePerHour;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public LabourRecord() {}

    public User getWorker() { return worker; }
    public void setWorker(User worker) { this.worker = worker; }

    public FarmActivity getActivity() { return activity; }
    public void setActivity(FarmActivity activity) { this.activity = activity; }

    public LocalDate getWorkDate() { return workDate; }
    public void setWorkDate(LocalDate workDate) { this.workDate = workDate; }

    public Double getHoursWorked() { return hoursWorked; }
    public void setHoursWorked(Double hoursWorked) { this.hoursWorked = hoursWorked; }

    public Double getWageRatePerHour() { return wageRatePerHour; }
    public void setWageRatePerHour(Double wageRatePerHour) { this.wageRatePerHour = wageRatePerHour; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
