package com.smartagri.entity;

import com.smartagri.enums.QualityGrade;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "harvest_records")
public class HarvestRecord extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocation_id", nullable = false)
    private CropAllocation cropAllocation;

    @Column(name = "harvest_date", nullable = false)
    private LocalDate harvestDate;

    @Column(name = "quantity_kg", nullable = false)
    private Double quantityKg;

    @Enumerated(EnumType.STRING)
    @Column(name = "quality_grade", length = 30)
    private QualityGrade qualityGrade = QualityGrade.GRADE_A;

    @Column(name = "storage_location", length = 200)
    private String storageLocation;

    @Column(name = "market_price_per_kg")
    private Double marketPricePerKg;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public HarvestRecord() {}

    public CropAllocation getCropAllocation() { return cropAllocation; }
    public void setCropAllocation(CropAllocation cropAllocation) { this.cropAllocation = cropAllocation; }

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
