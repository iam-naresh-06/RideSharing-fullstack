package com.example.springapp.dto;

public class AdminAnalyticsDto {

    private long totalUsers;
    private long totalDrivers;
    private long totalRides;
    private long completedRides;
    private long ongoingRides;
    private long availableDrivers;
    private long busyDrivers;

    public AdminAnalyticsDto(
            long totalUsers,
            long totalDrivers,
            long totalRides,
            long completedRides,
            long ongoingRides,
            long availableDrivers,
            long busyDrivers
    ) {
        this.totalUsers = totalUsers;
        this.totalDrivers = totalDrivers;
        this.totalRides = totalRides;
        this.completedRides = completedRides;
        this.ongoingRides = ongoingRides;
        this.availableDrivers = availableDrivers;
        this.busyDrivers = busyDrivers;
    }

    public long getTotalUsers() { return totalUsers; }
    public long getTotalDrivers() { return totalDrivers; }
    public long getTotalRides() { return totalRides; }
    public long getCompletedRides() { return completedRides; }
    public long getOngoingRides() { return ongoingRides; }
    public long getAvailableDrivers() { return availableDrivers; }
    public long getBusyDrivers() { return busyDrivers; }
}