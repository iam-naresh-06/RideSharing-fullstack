package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.RideService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RideServiceImpl implements RideService {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public RideServiceImpl(RideRepository rideRepository,
                           UserRepository userRepository,
                           DriverRepository driverRepository) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    @Override
    public RideDto requestRide(CreateRideRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException(
                        "User not found with id " + request.getUserId()));

        Ride ride = new Ride();
        ride.setUser(user);
        ride.setPickupLocation(request.getPickupLocation());
        ride.setDropLocation(request.getDropLocation());
        ride.setStatus(RideStatus.REQUESTED);

        Ride savedRide = rideRepository.save(ride);
        return mapToDto(savedRide);
    }

    @Override
    public RideDto getRideById(Long id) {
        Ride ride = rideRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Ride not found with id " + id));
        return mapToDto(ride);
    }

    @Override
    public List<RideDto> getRidesByUser(Long userId) {
        return rideRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<RideDto> getRidesByDriver(Long driverId) {
        return rideRepository.findByDriverId(driverId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public RideDto updateRideStatus(Long rideId, RideStatus status) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException(
                        "Ride not found with id " + rideId));

        ride.setStatus(status);
        Ride updatedRide = rideRepository.save(ride);
        return mapToDto(updatedRide);
    }

    private RideDto mapToDto(Ride ride) {
        return new RideDto(
                ride.getId(),
                ride.getPickupLocation(),
                ride.getDropLocation(),
                ride.getStatus(),
                ride.getUser().getId(),
                ride.getDriver() != null ? ride.getDriver().getId() : null
        );
    }
}

