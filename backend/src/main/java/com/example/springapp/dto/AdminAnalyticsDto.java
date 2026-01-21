package com.example.springapp.dto;

public class AdminAnalyticsDto {

    // Basic counts
    private long totalUsers;
    private long totalDrivers;
    private long totalRides;
    private long completedRides;
    private long ongoingRides;
    private long cancelledRides;
    private long availableDrivers;
    private long busyDrivers;

    // Revenue metrics
    private double totalRevenue;
    private double todayRevenue;
    private double monthRevenue;

    // Rating analytics
    private double averageUserRating;
    private double averageDriverRating;
    private long totalRatings;
    private long lowRatedDriversCount;

    // Ride statistics
    private double averageRideDistance;
    private double averageFare;
    private double completionRate;

    // User/Driver metrics
    private long activeUsers;
    private long activeDrivers;
    private long newUsersThisMonth;
    private long newDriversThisMonth;

    public AdminAnalyticsDto() {}

    // Getters and Setters
    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalDrivers() { return totalDrivers; }
    public void setTotalDrivers(long totalDrivers) { this.totalDrivers = totalDrivers; }

    public long getTotalRides() { return totalRides; }
    public void setTotalRides(long totalRides) { this.totalRides = totalRides; }

    public long getCompletedRides() { return completedRides; }
    public void setCompletedRides(long completedRides) { this.completedRides = completedRides; }

    public long getOngoingRides() { return ongoingRides; }
    public void setOngoingRides(long ongoingRides) { this.ongoingRides = ongoingRides; }

    public long getCancelledRides() { return cancelledRides; }
    public void setCancelledRides(long cancelledRides) { this.cancelledRides = cancelledRides; }

    public long getAvailableDrivers() { return availableDrivers; }
    public void setAvailableDrivers(long availableDrivers) { this.availableDrivers = availableDrivers; }

    public long getBusyDrivers() { return busyDrivers; }
    public void setBusyDrivers(long busyDrivers) { this.busyDrivers = busyDrivers; }

    public double getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(double totalRevenue) { this.totalRevenue = totalRevenue; }

    public double getTodayRevenue() { return todayRevenue; }
    public void setTodayRevenue(double todayRevenue) { this.todayRevenue = todayRevenue; }

    public double getMonthRevenue() { return monthRevenue; }
    public void setMonthRevenue(double monthRevenue) { this.monthRevenue = monthRevenue; }

    public double getAverageUserRating() { return averageUserRating; }
    public void setAverageUserRating(double averageUserRating) { this.averageUserRating = averageUserRating; }

    public double getAverageDriverRating() { return averageDriverRating; }
    public void setAverageDriverRating(double averageDriverRating) { this.averageDriverRating = averageDriverRating; }

    public long getTotalRatings() { return totalRatings; }
    public void setTotalRatings(long totalRatings) { this.totalRatings = totalRatings; }

    public long getLowRatedDriversCount() { return lowRatedDriversCount; }
    public void setLowRatedDriversCount(long lowRatedDriversCount) { this.lowRatedDriversCount = lowRatedDriversCount; }

    public double getAverageRideDistance() { return averageRideDistance; }
    public void setAverageRideDistance(double averageRideDistance) { this.averageRideDistance = averageRideDistance; }

    public double getAverageFare() { return averageFare; }
    public void setAverageFare(double averageFare) { this.averageFare = averageFare; }

    public double getCompletionRate() { return completionRate; }
    public void setCompletionRate(double completionRate) { this.completionRate = completionRate; }

    public long getActiveUsers() { return activeUsers; }
    public void setActiveUsers(long activeUsers) { this.activeUsers = activeUsers; }

    public long getActiveDrivers() { return activeDrivers; }
    public void setActiveDrivers(long activeDrivers) { this.activeDrivers = activeDrivers; }

    public long getNewUsersThisMonth() { return newUsersThisMonth; }
    public void setNewUsersThisMonth(long newUsersThisMonth) { this.newUsersThisMonth = newUsersThisMonth; }

    public long getNewDriversThisMonth() { return newDriversThisMonth; }
    public void setNewDriversThisMonth(long newDriversThisMonth) { this.newDriversThisMonth = newDriversThisMonth; }
}