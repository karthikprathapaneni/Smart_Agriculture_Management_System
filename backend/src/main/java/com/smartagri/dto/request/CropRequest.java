package com.smartagri.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public class CropRequest {
    @NotBlank(message = "Crop name is required")
    private String cropName;
    private String variety;
    private String category;
    @Positive(message = "Growth duration must be positive")
    private Integer typicalGrowthDurationDays;
    private String description;

    public CropRequest() {}

    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getVariety() { return variety; }
    public void setVariety(String variety) { this.variety = variety; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Integer getTypicalGrowthDurationDays() { return typicalGrowthDurationDays; }
    public void setTypicalGrowthDurationDays(Integer typicalGrowthDurationDays) { this.typicalGrowthDurationDays = typicalGrowthDurationDays; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
