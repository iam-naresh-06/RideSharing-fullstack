package com.example.springapp.service;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;

import java.util.List;

public interface RideService {

    RideResponseDto requestRide(CreateRideRequest request, String userEmail);

    List<RideResponseDto> getUserRidesByEmail(String email);

    List<RideResponseDto> getDriverRidesByEmail(String email);

    List<RideResponseDto> getAvailableRides();

    List<RideResponseDto> getAllRides();
    
    RideResponseDto assignDriverByEmail(Long rideId, String driverEmail);

    RideResponseDto acceptRide(Long rideId, String driverEmail);

    RideResponseDto declineRide(Long rideId, String driverEmail);

    RideResponseDto startRide(Long rideId, String driverEmail);
    
    RideResponseDto completeRide(Long rideId);

}
