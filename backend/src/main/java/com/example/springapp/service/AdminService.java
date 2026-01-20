package com.example.springapp.service;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;

import java.util.List;

public interface AdminService {

    AdminAnalyticsDto getAnalytics();

    List<RideResponseDto> getAllRides();

    List<DriverDto> getAllDrivers();
}