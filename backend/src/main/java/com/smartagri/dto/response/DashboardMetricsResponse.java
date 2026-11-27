package com.smartagri.dto.response;

import java.util.Map;

public class DashboardMetricsResponse {
    private long totalFarms;
    private long totalFields;
    private long activeCrops;
    private long ongoingActivities;
    private long pendingTasks;
    private long upcomingIrrigations;
    private double totalHarvestKg;
    private Map<String, Long> cropLifecycleDistribution;
    private Map<String, Long> taskStatusDistribution;
    private Map<String, Double> resourceConsumption;

    public DashboardMetricsResponse() {}

    public long getTotalFarms() { return totalFarms; }
    public void setTotalFarms(long totalFarms) { this.totalFarms = totalFarms; }

    public long getTotalFields() { return totalFields; }
    public void setTotalFields(long totalFields) { this.totalFields = totalFields; }

    public long getActiveCrops() { return activeCrops; }
    public void setActiveCrops(long activeCrops) { this.activeCrops = activeCrops; }

    public long getOngoingActivities() { return ongoingActivities; }
    public void setOngoingActivities(long ongoingActivities) { this.ongoingActivities = ongoingActivities; }

    public long getPendingTasks() { return pendingTasks; }
    public void setPendingTasks(long pendingTasks) { this.pendingTasks = pendingTasks; }

    public long getUpcomingIrrigations() { return upcomingIrrigations; }
    public void setUpcomingIrrigations(long upcomingIrrigations) { this.upcomingIrrigations = upcomingIrrigations; }

    public double getTotalHarvestKg() { return totalHarvestKg; }
    public void setTotalHarvestKg(double totalHarvestKg) { this.totalHarvestKg = totalHarvestKg; }

    public Map<String, Long> getCropLifecycleDistribution() { return cropLifecycleDistribution; }
    public void setCropLifecycleDistribution(Map<String, Long> cropLifecycleDistribution) { this.cropLifecycleDistribution = cropLifecycleDistribution; }

    public Map<String, Long> getTaskStatusDistribution() { return taskStatusDistribution; }
    public void setTaskStatusDistribution(Map<String, Long> taskStatusDistribution) { this.taskStatusDistribution = taskStatusDistribution; }

    public Map<String, Double> getResourceConsumption() { return resourceConsumption; }
    public void setResourceConsumption(Map<String, Double> resourceConsumption) { this.resourceConsumption = resourceConsumption; }
}
