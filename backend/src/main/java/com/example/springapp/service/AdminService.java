package com.example.springapp.service;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.dto.UserDto;

import java.util.List;

public interface AdminService {

    AdminAnalyticsDto getAnalytics();
    
    // Time-series analytics
    List<com.example.springapp.dto.DailyMetricDto> getRevenueOverTime(int days);
    List<com.example.springapp.dto.DailyMetricDto> getRidesOverTime(int days);


    List<RideResponseDto> getAllRides();

    List<DriverDto> getAllDrivers();

    List<UserDto> getAllUsers();
    
    // Details
    com.example.springapp.dto.AdminUserDetailDto getUserDetails(String userId);
    com.example.springapp.dto.AdminDriverDetailDto getDriverDetails(String driverId);

    void verifyDriver(String driverId, com.example.springapp.enums.VerificationStatus status);
}