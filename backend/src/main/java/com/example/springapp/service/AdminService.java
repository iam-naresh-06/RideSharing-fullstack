package com.example.springapp.service;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.dto.UserDto;

import java.util.List;

public interface AdminService {

    AdminAnalyticsDto getAnalytics();

    List<RideResponseDto> getAllRides();

    List<DriverDto> getAllDrivers();

    List<UserDto> getAllUsers();
    
    // Details
    com.example.springapp.dto.AdminUserDetailDto getUserDetails(String userId);
    com.example.springapp.dto.AdminDriverDetailDto getDriverDetails(String driverId);

    void verifyDriver(String driverId, com.example.springapp.enums.VerificationStatus status);
}