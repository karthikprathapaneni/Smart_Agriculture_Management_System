package com.smartagri.entity;

import com.smartagri.enums.TaskStatus;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "task_assignments")
public class TaskAssignment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id", nullable = false)
    private FarmActivity activity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private User worker;

    @Column(name = "assigned_date", nullable = false)
    private LocalDate assignedDate;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TaskStatus status = TaskStatus.ASSIGNED;

    @Column(name = "completed_date")
    private LocalDate completedDate;

    @Column(name = "worker_notes", columnDefinition = "TEXT")
    private String workerNotes;

    public TaskAssignment() {}

    public FarmActivity getActivity() { return activity; }
    public void setActivity(FarmActivity activity) { this.activity = activity; }

    public User getWorker() { return worker; }
    public void setWorker(User worker) { this.worker = worker; }

    public LocalDate getAssignedDate() { return assignedDate; }
    public void setAssignedDate(LocalDate assignedDate) { this.assignedDate = assignedDate; }

    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public LocalDate getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDate completedDate) { this.completedDate = completedDate; }

    public String getWorkerNotes() { return workerNotes; }
    public void setWorkerNotes(String workerNotes) { this.workerNotes = workerNotes; }
}
