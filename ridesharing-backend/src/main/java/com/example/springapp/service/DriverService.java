package com.example.springapp.service;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.enums.DriverAvailability;

import java.util.List;

public interface DriverService {

    DriverDto registerDriver(CreateDriverRequest request);

    DriverDto getDriverById(Long id);

    List<DriverDto> getAllDrivers();

    List<DriverDto> getDriversByAvailability(DriverAvailability availability);

    DriverDto updateAvailability(Long driverId, DriverAvailability availability);

    void updateAvailabilityByEmail(String email, DriverAvailability availability);

    DriverDto getDriverByEmail(String email);
}