package com.example.springapp.controller;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideDto;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.service.RideService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@CrossOrigin("*")
public class RideController {

    private final RideService rideService;

    public RideController(RideService rideService) {
        this.rideService = rideService;
    }

    // 1️⃣ User requests a ride
    @PostMapping("/request")
    public RideDto requestRide(@RequestBody CreateRideRequest request) {
        return rideService.requestRide(request);
    }

    // 2️⃣ Get ride by ID
    @GetMapping("/{id}")
    public RideDto getRideById(@PathVariable Long id) {
        return rideService.getRideById(id);
    }

    // 3️⃣ Get all rides for a user
    @GetMapping("/user/{userId}")
    public List<RideDto> getRidesByUser(@PathVariable Long userId) {
        return rideService.getRidesByUser(userId);
    }

    // 4️⃣ Get all rides for a driver
    @GetMapping("/driver/{driverId}")
    public List<RideDto> getRidesByDriver(@PathVariable Long driverId) {
        return rideService.getRidesByDriver(driverId);
    }

    // 5️⃣ Update ride status
    @PatchMapping("/{rideId}/status")
    public RideDto updateRideStatus(
            @PathVariable Long rideId,
            @RequestParam RideStatus status) {
        return rideService.updateRideStatus(rideId, status);
    }

    @PatchMapping("/{rideId}/assign")
    public RideDto assignDriver(
            @PathVariable Long rideId) {
        return rideService.assignDriver(rideId);
    }

    @PatchMapping("/{rideId}/start")
    public RideDto startRide(@PathVariable Long rideId) {
        return rideService.startRide(rideId);
    }

    @PatchMapping("/{rideId}/complete")
    public RideDto completeRide(@PathVariable Long rideId) {
        return rideService.completeRide(rideId);
    }

}
