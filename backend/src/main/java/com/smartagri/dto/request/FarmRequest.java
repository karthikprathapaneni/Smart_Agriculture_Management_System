package com.smartagri.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public class FarmRequest {
    @NotBlank(message = "Farm name is required")
    private String name;

    private String location;

    @NotNull(message = "Total area is required")
    @Positive(message = "Total area must be greater than 0")
    private Double totalAreaHectares;

    private String farmType;
    private String description;
    private LocalDate establishedDate;

    public FarmRequest() {}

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
