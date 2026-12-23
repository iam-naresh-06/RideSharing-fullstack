package com.example.springapp.service;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;

import java.util.List;

public interface RideService {

    RideResponseDto requestRide(CreateRideRequest request, String userEmail);
    
    double estimateFare(String vehicleType, double distance);

    List<RideResponseDto> getUserRidesByEmail(String email);

    List<RideResponseDto> getDriverRidesByEmail(String email);

    List<RideResponseDto> getAvailableRides();

    List<RideResponseDto> getAllRides();

    RideResponseDto assignDriverByEmail(String rideId, String driverEmail);

    RideResponseDto acceptRide(String rideId, String driverEmail);

    RideResponseDto declineRide(String rideId, String driverEmail);

    RideResponseDto startRide(String rideId, String driverEmail, String otp);

    RideResponseDto completeRide(String rideId, String driverEmail);

    RideResponseDto cancelRide(String rideId, String userEmail);

    void triggerSos(String rideId, String identifier, boolean isAdmin);


}
