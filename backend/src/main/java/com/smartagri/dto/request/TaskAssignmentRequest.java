package com.smartagri.dto.request;

import jakarta.validation.constraints.NotNull;

public class TaskAssignmentRequest {
    @NotNull(message = "Worker ID is required")
    private Long workerId;

    private String instructions;

    public TaskAssignmentRequest() {}

    public Long getWorkerId() { return workerId; }
    public void setWorkerId(Long workerId) { this.workerId = workerId; }

    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
}
