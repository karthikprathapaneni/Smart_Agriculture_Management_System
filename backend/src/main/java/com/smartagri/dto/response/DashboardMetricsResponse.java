package com.smartagri.dto.response;

import java.util.List;
import java.util.Map;

public class DashboardMetricsResponse {
    private long totalFarms;
    private double totalAreaHectares;
    private long totalFields;
    private long activeCrops;
    private long ongoingActivities;
    private long pendingTasks;
    private long overdueActivities;
    private long upcomingIrrigations;
    private double totalHarvestKg;
    private double totalHarvestValue;
    private long totalUsers;
    private long activeUsers;
    private Map<String, Long> cropLifecycleDistribution;
    private Map<String, Long> taskStatusDistribution;
    private Map<String, Double> resourceConsumption;
    private List<HarvestRecordResponse> recentHarvests;
    private List<FarmActivityResponse> recentActivities;
    private List<IrrigationScheduleResponse> upcomingIrrigationList;

    public DashboardMetricsResponse() {}

    public long getTotalFarms() { return totalFarms; }
    public void setTotalFarms(long totalFarms) { this.totalFarms = totalFarms; }
    public double getTotalAreaHectares() { return totalAreaHectares; }
    public void setTotalAreaHectares(double totalAreaHectares) { this.totalAreaHectares = totalAreaHectares; }
    public long getTotalFields() { return totalFields; }
    public void setTotalFields(long totalFields) { this.totalFields = totalFields; }
    public long getActiveCrops() { return activeCrops; }
    public void setActiveCrops(long activeCrops) { this.activeCrops = activeCrops; }
    public long getOngoingActivities() { return ongoingActivities; }
    public void setOngoingActivities(long ongoingActivities) { this.ongoingActivities = ongoingActivities; }
    public long getPendingTasks() { return pendingTasks; }
    public void setPendingTasks(long pendingTasks) { this.pendingTasks = pendingTasks; }
    public long getOverdueActivities() { return overdueActivities; }
    public void setOverdueActivities(long overdueActivities) { this.overdueActivities = overdueActivities; }
    public long getUpcomingIrrigations() { return upcomingIrrigations; }
    public void setUpcomingIrrigations(long upcomingIrrigations) { this.upcomingIrrigations = upcomingIrrigations; }
    public double getTotalHarvestKg() { return totalHarvestKg; }
    public void setTotalHarvestKg(double totalHarvestKg) { this.totalHarvestKg = totalHarvestKg; }
    public double getTotalHarvestValue() { return totalHarvestValue; }
    public void setTotalHarvestValue(double totalHarvestValue) { this.totalHarvestValue = totalHarvestValue; }
    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
    public long getActiveUsers() { return activeUsers; }
    public void setActiveUsers(long activeUsers) { this.activeUsers = activeUsers; }
    public Map<String, Long> getCropLifecycleDistribution() { return cropLifecycleDistribution; }
    public void setCropLifecycleDistribution(Map<String, Long> cropLifecycleDistribution) { this.cropLifecycleDistribution = cropLifecycleDistribution; }
    public Map<String, Long> getTaskStatusDistribution() { return taskStatusDistribution; }
    public void setTaskStatusDistribution(Map<String, Long> taskStatusDistribution) { this.taskStatusDistribution = taskStatusDistribution; }
    public Map<String, Double> getResourceConsumption() { return resourceConsumption; }
    public void setResourceConsumption(Map<String, Double> resourceConsumption) { this.resourceConsumption = resourceConsumption; }
    public List<HarvestRecordResponse> getRecentHarvests() { return recentHarvests; }
    public void setRecentHarvests(List<HarvestRecordResponse> recentHarvests) { this.recentHarvests = recentHarvests; }
    public List<FarmActivityResponse> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<FarmActivityResponse> recentActivities) { this.recentActivities = recentActivities; }
    public List<IrrigationScheduleResponse> getUpcomingIrrigationList() { return upcomingIrrigationList; }
    public void setUpcomingIrrigationList(List<IrrigationScheduleResponse> upcomingIrrigationList) { this.upcomingIrrigationList = upcomingIrrigationList; }
}
