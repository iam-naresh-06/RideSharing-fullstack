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

    // ================= ANALYTICS =================

    @Override
    public AdminAnalyticsDto getAnalytics() {

        long totalUsers = userRepository.count();
        long totalDrivers = driverRepository.count();
        long totalRides = rideRepository.count();

        long completedRides =
                rideRepository.countByStatus(RideStatus.COMPLETED);

        long ongoingRides =
                rideRepository.countByStatus(RideStatus.STARTED);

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

    // ================= RIDES =================

    @Override
    public List<RideResponseDto> getAllRides() {
        return rideRepository.findAll()
                .stream()
                .map(this::toRideDto)
                .collect(Collectors.toList());
    }

    // ================= DRIVERS =================

    @Override
    public List<DriverDto> getAllDrivers() {
        return driverRepository.findAll()
                .stream()
                .map(this::toDriverDto)
                .collect(Collectors.toList());
    }

    // ================= MAPPERS =================

        private RideResponseDto toRideDto(Ride ride) {

        RideResponseDto dto = new RideResponseDto();

        dto.setId(ride.getId());

        if (ride.getUser() != null) {
                dto.setUserEmail(ride.getUser().getEmail());
        }

        if (ride.getDriver() != null) {
                dto.setDriverEmail(ride.getDriver().getEmail());
        }

        dto.setPickupLat(ride.getPickupLat());
        dto.setPickupLng(ride.getPickupLng());
        dto.setPickupAddress(ride.getPickupAddress());

        dto.setDropLat(ride.getDropLat());
        dto.setDropLng(ride.getDropLng());
        dto.setDropAddress(ride.getDropAddress());

        dto.setDistance(ride.getDistance());
        dto.setFare(ride.getFare());

        dto.setStatus(ride.getStatus());

        // ✅ FIXED TIMESTAMP CONVERSION
        dto.setCreatedAt(
                ride.getCreatedAt() != null
                ? ride.getCreatedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : null
        );

        dto.setStartedAt(
                ride.getStartedAt() != null
                ? ride.getStartedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : null
        );

        dto.setCompletedAt(
                ride.getCompletedAt() != null
                ? ride.getCompletedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : null
        );

        return dto;
        }
    private DriverDto toDriverDto(Driver d) {
        return new DriverDto(
                d.getId(),
                d.getName(),
                d.getEmail(),
                d.getPhone(),
                d.getVehicleNumber(),
                d.getAvailability(),
                d.isEnabled()
        );
    }
}