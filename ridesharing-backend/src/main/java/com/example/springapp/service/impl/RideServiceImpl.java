package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.RideService;

import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RideServiceImpl implements RideService {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public RideServiceImpl(
            RideRepository rideRepository,
            UserRepository userRepository,
            DriverRepository driverRepository
    ) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    // ================= REQUEST RIDE =================

    @Override
    public RideResponseDto requestRide(CreateRideRequest request, String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Ride ride = new Ride();
        ride.setUserId(user.getId());
        ride.setPickupLocation(request.getPickupLocation());
        ride.setDropLocation(request.getDropLocation());
        ride.setStatus(RideStatus.REQUESTED);

        return mapToResponse(rideRepository.save(ride));
    }


    // ================= GET USER RIDES =================
    @Override
    public List<RideResponseDto> getUserRidesByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return rideRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ================= GET DRIVER RIDES =================

    @Override
    public List<RideResponseDto> getDriverRidesByEmail(String email) {

        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        return rideRepository.findByDriverId(driver.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }


    // ================= ACCEPT RIDE =================
    @Override
    @Transactional
    public RideResponseDto acceptRide(Long rideId, String driverEmail) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getStatus() != RideStatus.REQUESTED) {
                throw new RuntimeException("Ride already accepted");
        }

        Driver driver = driverRepository.findByEmail(driverEmail)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        // 1️⃣ Check availability
        if (driver.getAvailability() != DriverAvailability.AVAILABLE) {
            throw new RuntimeException("Driver is not available");
        }

        // 2️⃣ Assign driver
        ride.setDriverId(driver.getId());
        ride.setStatus(RideStatus.ACCEPTED);

        // 3️⃣ Mark driver busy
        driver.setAvailability(DriverAvailability.UNAVAILABLE);

        driverRepository.save(driver);
        rideRepository.save(ride);

        return mapToResponse(ride);
    }


    // ================= ASSIGN RIDE =================
    @Override
    public RideResponseDto assignDriverByEmail(Long rideId, String driverEmail) {

        Driver driver = driverRepository.findByEmail(driverEmail)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        ride.setDriverId(driver.getId());
        ride.setStatus(RideStatus.ACCEPTED);

        return mapToResponse(rideRepository.save(ride));
    }


    // ================= DECLINE RIDE =================
    @Override
    public RideResponseDto declineRide(Long rideId, String driverEmail) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getStatus() != RideStatus.REQUESTED) {
            throw new RuntimeException("Ride cannot be declined");
        }

        // Ride remains open for other drivers
        ride.setDriverId(null);
        ride.setStatus(RideStatus.REQUESTED);

        return mapToResponse(rideRepository.save(ride));
    }


    // ================= GET AVAILABLE RIDES =================
    @Override
        public List<RideResponseDto> getAvailableRides() {

        return rideRepository.findByStatus(RideStatus.REQUESTED)
                .stream()
                .filter(ride -> ride.getDriverId() == null)
                .map(this::mapToResponse)
                .toList();
        }


        // ================= START RIDE =================
        @Override
        @Transactional
        public RideResponseDto startRide(Long rideId, String driverEmail) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        // 1️⃣ Ride must be ACCEPTED
        if (ride.getStatus() != RideStatus.ACCEPTED) {
                throw new RuntimeException("Ride cannot be started");
        }

        // 2️⃣ Ensure correct driver
        Driver driver = driverRepository.findByEmail(driverEmail)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (!driver.getId().equals(ride.getDriverId())) {
                throw new RuntimeException("You are not assigned to this ride");
        }

        // 3️⃣ Update status
        ride.setStatus(RideStatus.ONGOING);

        return mapToResponse(rideRepository.save(ride));
        }


    // ================= COMPLETE RIDE =================
    @Override
    @Transactional
    public RideResponseDto completeRide(Long rideId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getDriverId() == null) {
            throw new RuntimeException("Ride has no assigned driver");
        }

        Driver driver = driverRepository.findById(ride.getDriverId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        ride.setStatus(RideStatus.COMPLETED);
        driver.setAvailability(DriverAvailability.AVAILABLE);

        driverRepository.save(driver);
        rideRepository.save(ride);

        return mapToResponse(ride);
    }

    @Override
    public List<RideResponseDto> getAllRides() {
        return rideRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ================= MAPPER =================

    private RideResponseDto mapToResponse(Ride ride) {
        return new RideResponseDto(
                ride.getId(),
                ride.getUserId(),
                ride.getDriverId(),
                ride.getPickupLocation(),
                ride.getDropLocation(),
                ride.getStatus()
        );
    }
}
