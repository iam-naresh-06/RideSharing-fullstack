package com.example.springapp.service.impl;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.AdminService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final RideRepository rideRepository;

    public AdminServiceImpl(
            UserRepository userRepository,
            DriverRepository driverRepository,
            RideRepository rideRepository
    ) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.rideRepository = rideRepository;
    }

    @Override
    public AdminAnalyticsDto getAnalytics() {

        long totalUsers = userRepository.count();
        long totalDrivers = driverRepository.count();
        long totalRides = rideRepository.count();

        long completedRides = rideRepository.countByStatus(RideStatus.COMPLETED);
        long ongoingRides = rideRepository.countByStatus(RideStatus.ONGOING);

        long availableDrivers =
                driverRepository.countByAvailability(DriverAvailability.AVAILABLE);

        long busyDrivers =
                driverRepository.countByAvailability(DriverAvailability.UNAVAILABLE);

        return new AdminAnalyticsDto(
                totalUsers,
                totalDrivers,
                totalRides,
                completedRides,
                ongoingRides,
                availableDrivers,
                busyDrivers
        );
    }

    @Override
    public List<RideResponseDto> getAllRides() {
        return rideRepository.findAll()
                .stream()
                .map(r -> new RideResponseDto(
                        r.getId(),
                        r.getUserId(),
                        r.getDriverId(),
                        r.getPickupLocation(),
                        r.getDropLocation(),
                        r.getStatus()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<DriverDto> getAllDrivers() {
        return driverRepository.findAll()
                .stream()
                .map(d -> new DriverDto(
                        d.getId(),
                        d.getName(),
                        d.getEmail(),
                        d.getPhone(),
                        d.getVehicleNumber(),
                        d.getAvailability(),
                        d.isEnabled()
                ))
                .collect(Collectors.toList());
    }
}