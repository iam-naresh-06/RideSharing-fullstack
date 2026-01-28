package com.example.springapp.dto;

import java.util.List;

public class AdminUserDetailDto {
    private UserDto user;
    private List<RideResponseDto> rides;
    private double totalSpent;
    private long totalRides;

    public AdminUserDetailDto(UserDto user, List<RideResponseDto> rides, double totalSpent, long totalRides) {
        this.user = user;
        this.rides = rides;
        this.totalSpent = totalSpent;
        this.totalRides = totalRides;
    }

    // Getters and Setters
    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public List<RideResponseDto> getRides() { return rides; }
    public void setRides(List<RideResponseDto> rides) { this.rides = rides; }

    public double getTotalSpent() { return totalSpent; }
    public void setTotalSpent(double totalSpent) { this.totalSpent = totalSpent; }

    public long getTotalRides() { return totalRides; }
    public void setTotalRides(long totalRides) { this.totalRides = totalRides; }
}
