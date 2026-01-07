package com.example.springapp.controller;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.RideService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    private final RideService rideService;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public RideController(
            RideService rideService,
            UserRepository userRepository,
            DriverRepository driverRepository
    ) {
        this.rideService = rideService;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    // USER REQUEST RIDE
    @PostMapping
    public RideResponseDto requestRide(
            @RequestBody CreateRideRequest request,
            Authentication authentication
    ) {
        String email = authentication.getName().split(":")[1];
        return rideService.requestRide(request, email);
    }

    // USER VIEW RIDES
    @GetMapping("/user")
    public List<RideResponseDto> getUserRides(Authentication authentication) {
        String email = authentication.getName().split(":")[1];

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return rideService.getUserRides(user.getId());
    }

    // DRIVER VIEW RIDES
    @GetMapping("/driver")
    public List<RideResponseDto> getDriverRides(Authentication authentication) {
        String email = authentication.getName().split(":")[1];

        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        return rideService.getDriverRides(driver.getId());
    }

    // DRIVER ASSIGN RIDE
    @PostMapping("/{rideId}/assign")
    public RideResponseDto assignRide(
            @PathVariable Long rideId,
            Authentication authentication
    ) {
        String email = authentication.getName().split(":")[1];

        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        return rideService.assignDriver(rideId, driver.getId());
    }

    @PostMapping("/{rideId}/start")
    public RideResponseDto startRide(@PathVariable Long rideId) {
        return rideService.startRide(rideId);
    }

    @PostMapping("/{rideId}/complete")
    public RideResponseDto completeRide(@PathVariable Long rideId) {
        return rideService.completeRide(rideId);
    }
}
