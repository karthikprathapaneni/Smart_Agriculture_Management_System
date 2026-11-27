package com.smartagri.dto.request;

import com.smartagri.enums.CropLifecycleStage;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class LifecycleStageUpdateRequest {
    @NotNull(message = "Stage is required")
    private CropLifecycleStage stage;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate expectedEndDate;
    private String observations;

    public LifecycleStageUpdateRequest() {}

    public CropLifecycleStage getStage() { return stage; }
    public void setStage(CropLifecycleStage stage) { this.stage = stage; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getExpectedEndDate() { return expectedEndDate; }
    public void setExpectedEndDate(LocalDate expectedEndDate) { this.expectedEndDate = expectedEndDate; }

    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
