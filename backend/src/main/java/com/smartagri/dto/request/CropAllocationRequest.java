package com.smartagri.dto.request;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class CropAllocationRequest {
    @NotNull(message = "Field ID is required")
    private Long fieldId;

    @NotNull(message = "Crop ID is required")
    private Long cropId;

    @NotNull(message = "Allocated date is required")
    private LocalDate allocatedDate;

    private LocalDate sowingDate;
    private LocalDate expectedHarvestDate;
    private String season;
    private String notes;

    public CropAllocationRequest() {}

    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }

    public Long getCropId() { return cropId; }
    public void setCropId(Long cropId) { this.cropId = cropId; }

    public LocalDate getAllocatedDate() { return allocatedDate; }
    public void setAllocatedDate(LocalDate allocatedDate) { this.allocatedDate = allocatedDate; }

    public LocalDate getSowingDate() { return sowingDate; }
    public void setSowingDate(LocalDate sowingDate) { this.sowingDate = sowingDate; }

    public LocalDate getExpectedHarvestDate() { return expectedHarvestDate; }
    public void setExpectedHarvestDate(LocalDate expectedHarvestDate) { this.expectedHarvestDate = expectedHarvestDate; }

    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
