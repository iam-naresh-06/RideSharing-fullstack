package com.example.springapp.service;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;

import java.util.List;

public interface RideService {

    RideResponseDto requestRide(CreateRideRequest request, String userEmail);

    List<RideResponseDto> getUserRides(Long userId);

    List<RideResponseDto> getDriverRides(Long driverId);

    RideResponseDto assignDriver(Long rideId, Long driverId);

    RideResponseDto startRide(Long rideId);

    RideResponseDto completeRide(Long rideId);
}
