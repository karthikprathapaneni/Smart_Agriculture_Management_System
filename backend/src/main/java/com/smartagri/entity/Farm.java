package com.smartagri.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "farms")
public class Farm extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 500)
    private String location;

    @Column(name = "total_area_hectares")
    private Double totalAreaHectares;

    @Column(name = "farm_type", length = 100)
    private String farmType;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "established_date")
    private LocalDate establishedDate;

    public Farm() {}

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public Double getTotalAreaHectares() { return totalAreaHectares; }
    public void setTotalAreaHectares(Double totalAreaHectares) { this.totalAreaHectares = totalAreaHectares; }

    public String getFarmType() { return farmType; }
    public void setFarmType(String farmType) { this.farmType = farmType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getEstablishedDate() { return establishedDate; }
    public void setEstablishedDate(LocalDate establishedDate) { this.establishedDate = establishedDate; }
}
