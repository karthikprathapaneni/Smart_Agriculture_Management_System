package com.smartagri.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class EquipmentRequest {
    @NotNull(message = "Farm ID is required")
    private Long farmId;
    @NotBlank(message = "Equipment name is required")
    private String equipmentName;
    private String equipmentType;
    private String modelNumber;
    private LocalDate purchaseDate;
    private String conditionState = "GOOD";
    private boolean available = true;
    private String notes;

    public EquipmentRequest() {}

    public Long getFarmId() { return farmId; }
    public void setFarmId(Long farmId) { this.farmId = farmId; }
    public String getEquipmentName() { return equipmentName; }
    public void setEquipmentName(String equipmentName) { this.equipmentName = equipmentName; }
    public String getEquipmentType() { return equipmentType; }
    public void setEquipmentType(String equipmentType) { this.equipmentType = equipmentType; }
    public String getModelNumber() { return modelNumber; }
    public void setModelNumber(String modelNumber) { this.modelNumber = modelNumber; }
    public LocalDate getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(LocalDate purchaseDate) { this.purchaseDate = purchaseDate; }
    public String getConditionState() { return conditionState; }
    public void setConditionState(String conditionState) { this.conditionState = conditionState; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
