package com.example.springapp.service;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.UpdateProfileRequest;
import com.example.springapp.enums.DriverAvailability;

import java.util.List;

public interface DriverService {

    DriverDto registerDriver(CreateDriverRequest request);

    DriverDto getDriverById(String driverid);

    List<DriverDto> getAllDrivers();

    void toggleDriverStatus(String driverid);

    List<DriverDto> getDriversByAvailability(DriverAvailability availability);

    DriverDto updateAvailability(String driverId, DriverAvailability availability);

    void updateAvailabilityByIdentifier(String identifier, DriverAvailability availability);

    DriverDto getDriverByIdentifier(String identifier);

    DriverDto updateDriverProfile(String identifier, UpdateProfileRequest request);

    void updateDriverLocation(String identifier, String rideId, double lat, double lng);

    DriverDto submitRegistrationDetails(
            String identifier, 
            String name, 
            String email, // Added email
            String vehicleNumber, 
            String aadharNumber,
            String licenseNumber,
            String rcNumber,
            String vehicleType,
            String vehicleModel,
            org.springframework.web.multipart.MultipartFile license, 
            org.springframework.web.multipart.MultipartFile rc,
            org.springframework.web.multipart.MultipartFile aadharCard
    );
}