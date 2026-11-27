package com.smartagri.dto.response;

import com.smartagri.enums.AllocationStatus;
import com.smartagri.enums.CropLifecycleStage;
import java.time.LocalDate;

public class CropAllocationResponse {
    private Long id;
    private Long fieldId;
    private String fieldName;
    private Long farmId;
    private String farmName;
    private Long cropId;
    private String cropName;
    private String cropVariety;
    private LocalDate allocatedDate;
    private LocalDate sowingDate;
    private LocalDate expectedHarvestDate;
    private LocalDate actualHarvestDate;
    private String season;
    private AllocationStatus status;
    private CropLifecycleStage currentStage;
    private String notes;

    public CropAllocationResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public Long getFarmId() { return farmId; }
    public void setFarmId(Long farmId) { this.farmId = farmId; }

    public String getFarmName() { return farmName; }
    public void setFarmName(String farmName) { this.farmName = farmName; }

    public Long getCropId() { return cropId; }
    public void setCropId(Long cropId) { this.cropId = cropId; }

    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }

    public String getCropVariety() { return cropVariety; }
    public void setCropVariety(String cropVariety) { this.cropVariety = cropVariety; }

    public LocalDate getAllocatedDate() { return allocatedDate; }
    public void setAllocatedDate(LocalDate allocatedDate) { this.allocatedDate = allocatedDate; }

    public LocalDate getSowingDate() { return sowingDate; }
    public void setSowingDate(LocalDate sowingDate) { this.sowingDate = sowingDate; }

    public LocalDate getExpectedHarvestDate() { return expectedHarvestDate; }
    public void setExpectedHarvestDate(LocalDate expectedHarvestDate) { this.expectedHarvestDate = expectedHarvestDate; }

    public LocalDate getActualHarvestDate() { return actualHarvestDate; }
    public void setActualHarvestDate(LocalDate actualHarvestDate) { this.actualHarvestDate = actualHarvestDate; }

    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }

    public AllocationStatus getStatus() { return status; }
    public void setStatus(AllocationStatus status) { this.status = status; }

    public CropLifecycleStage getCurrentStage() { return currentStage; }
    public void setCurrentStage(CropLifecycleStage currentStage) { this.currentStage = currentStage; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
