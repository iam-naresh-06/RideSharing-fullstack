package com.example.springapp.service;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideDto;
import com.example.springapp.enums.RideStatus;

import java.util.List;

public interface RideService {

    RideDto requestRide(CreateRideRequest request);

    RideDto getRideById(Long id);

    List<RideDto> getRidesByUser(Long userId);

    List<RideDto> getRidesByDriver(Long driverId);

    RideDto updateRideStatus(Long rideId, RideStatus status);

    RideDto assignDriver(Long rideId);

    RideDto startRide(Long rideId);
    
    RideDto completeRide(Long rideId);


}
