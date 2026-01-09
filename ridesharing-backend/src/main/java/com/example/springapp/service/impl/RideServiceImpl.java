package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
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

    public RideServiceImpl(
            RideRepository rideRepository,
            UserRepository userRepository,
            DriverRepository driverRepository
    ) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    // ================= USER =================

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

    @Override
    public List<RideResponseDto> getUserRidesByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return rideRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ================= DRIVER =================

    @Override
    public List<RideResponseDto> getDriverRidesByEmail(String email) {

        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        return rideRepository.findByDriverId(driver.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public RideResponseDto assignDriverByEmail(Long rideId, String driverEmail) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        Driver driver = driverRepository.findByEmail(driverEmail)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        ride.setDriverId(driver.getId());
        ride.setStatus(RideStatus.ASSIGNED);

        return mapToResponse(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto startRide(Long rideId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        ride.setStatus(RideStatus.ONGOING);
        return mapToResponse(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto completeRide(Long rideId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        ride.setStatus(RideStatus.COMPLETED);
        return mapToResponse(rideRepository.save(ride));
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

    @Override
public RideResponseDto acceptRide(Long rideId, String driverEmail) {

    Ride ride = rideRepository.findById(rideId)
            .orElseThrow(() -> new RuntimeException("Ride not found"));

    if (ride.getStatus() != RideStatus.REQUESTED) {
        throw new RuntimeException("Ride is not available");
    }

    Driver driver = driverRepository.findByEmail(driverEmail)
            .orElseThrow(() -> new RuntimeException("Driver not found"));

    ride.setDriverId(driver.getId());
    ride.setStatus(RideStatus.ASSIGNED);

    return mapToResponse(rideRepository.save(ride));
}

@Override
public RideResponseDto declineRide(Long rideId, String driverEmail) {

    Ride ride = rideRepository.findById(rideId)
            .orElseThrow(() -> new RuntimeException("Ride not found"));

    if (ride.getStatus() != RideStatus.REQUESTED) {
        throw new RuntimeException("Ride cannot be declined");
    }

    // keep ride open
    ride.setDriverId(null);
    ride.setStatus(RideStatus.REQUESTED);

    return mapToResponse(rideRepository.save(ride));
}


}
