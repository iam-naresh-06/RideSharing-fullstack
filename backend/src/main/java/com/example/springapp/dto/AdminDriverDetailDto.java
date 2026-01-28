package com.example.springapp.dto;

import java.util.List;

public class AdminDriverDetailDto {
    private DriverDto driver;
    private List<RideResponseDto> rides;
    private double totalEarned;
    private long totalRides;
    private double acceptanceRate; // Placeholder for future logic

    public AdminDriverDetailDto(DriverDto driver, List<RideResponseDto> rides, double totalEarned, long totalRides) {
        this.driver = driver;
        this.rides = rides;
        this.totalEarned = totalEarned;
        this.totalRides = totalRides;
        this.acceptanceRate = 100.0; // Default
    }

    // Getters and Setters
    public DriverDto getDriver() { return driver; }
    public void setDriver(DriverDto driver) { this.driver = driver; }

    public List<RideResponseDto> getRides() { return rides; }
    public void setRides(List<RideResponseDto> rides) { this.rides = rides; }

    public double getTotalEarned() { return totalEarned; }
    public void setTotalEarned(double totalEarned) { this.totalEarned = totalEarned; }

    public long getTotalRides() { return totalRides; }
    public void setTotalRides(long totalRides) { this.totalRides = totalRides; }

    public double getAcceptanceRate() { return acceptanceRate; }
    public void setAcceptanceRate(double acceptanceRate) { this.acceptanceRate = acceptanceRate; }
}
