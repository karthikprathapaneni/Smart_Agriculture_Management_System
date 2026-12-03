package com.smartagri.dto.request;

import com.smartagri.enums.ResourceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class ResourceUsageRequest {
    @NotNull(message = "Activity ID is required")
    private Long activityId;
    @NotNull(message = "Resource type is required")
    private ResourceType resourceType;
    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be positive")
    private Double quantity;
    @NotBlank(message = "Unit is required")
    private String unit;
    private Double costPerUnit;
    private String notes;

    public ResourceUsageRequest() {}

    public Long getActivityId() { return activityId; }
    public void setActivityId(Long activityId) { this.activityId = activityId; }
    public ResourceType getResourceType() { return resourceType; }
    public void setResourceType(ResourceType resourceType) { this.resourceType = resourceType; }
    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public Double getCostPerUnit() { return costPerUnit; }
    public void setCostPerUnit(Double costPerUnit) { this.costPerUnit = costPerUnit; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
