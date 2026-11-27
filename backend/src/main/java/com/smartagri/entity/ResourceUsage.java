package com.smartagri.entity;

import com.smartagri.enums.ResourceType;
import jakarta.persistence.*;

@Entity
@Table(name = "resource_usage")
public class ResourceUsage extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id", nullable = false)
    private FarmActivity activity;

    @Enumerated(EnumType.STRING)
    @Column(name = "resource_type", nullable = false, length = 50)
    private ResourceType resourceType;

    @Column(nullable = false)
    private Double quantity;

    @Column(nullable = false, length = 50)
    private String unit;

    @Column(name = "cost_per_unit")
    private Double costPerUnit;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public ResourceUsage() {}

    public FarmActivity getActivity() { return activity; }
    public void setActivity(FarmActivity activity) { this.activity = activity; }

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
