package com.smartagri.dto.request;

import com.smartagri.enums.QualityGrade;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public class HarvestRecordRequest {
    @NotNull(message = "Allocation ID is required")
    private Long allocationId;

    @NotNull(message = "Harvest date is required")
    private LocalDate harvestDate;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private Double quantityKg;

    private QualityGrade qualityGrade = QualityGrade.GRADE_A;
    private String storageLocation;
    private Double marketPricePerKg;
    private String notes;

    public HarvestRecordRequest() {}

    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }

    public LocalDate getHarvestDate() { return harvestDate; }
    public void setHarvestDate(LocalDate harvestDate) { this.harvestDate = harvestDate; }

    public Double getQuantityKg() { return quantityKg; }
    public void setQuantityKg(Double quantityKg) { this.quantityKg = quantityKg; }

    public QualityGrade getQualityGrade() { return qualityGrade; }
    public void setQualityGrade(QualityGrade qualityGrade) { this.qualityGrade = qualityGrade; }

    public String getStorageLocation() { return storageLocation; }
    public void setStorageLocation(String storageLocation) { this.storageLocation = storageLocation; }

    public Double getMarketPricePerKg() { return marketPricePerKg; }
    public void setMarketPricePerKg(Double marketPricePerKg) { this.marketPricePerKg = marketPricePerKg; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
