package com.smartagri.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class FarmResponse {
    private Long id;
    private String name;
    private String location;
    private Double totalAreaHectares;
    private String farmType;
    private String description;
    private LocalDate establishedDate;
    private Long ownerId;
    private String ownerName;
    private LocalDateTime createdAt;

    public FarmResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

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

    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
