package com.smartagri.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "crops")
public class Crop extends BaseEntity {

    @Column(name = "crop_name", nullable = false, length = 200)
    private String cropName;

    @Column(length = 200)
    private String variety;

    @Column(length = 100)
    private String category;

    @Column(name = "typical_growth_duration_days")
    private Integer typicalGrowthDurationDays;

    @Column(columnDefinition = "TEXT")
    private String description;

    public Crop() {}

    public Crop(String cropName, String variety, String category, Integer typicalGrowthDurationDays, String description) {
        this.cropName = cropName;
        this.variety = variety;
        this.category = category;
        this.typicalGrowthDurationDays = typicalGrowthDurationDays;
        this.description = description;
    }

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
