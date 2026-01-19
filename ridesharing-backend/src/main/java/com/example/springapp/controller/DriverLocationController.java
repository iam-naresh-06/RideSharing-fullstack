package com.example.springapp.controller;

import com.example.springapp.entity.DriverLocation;
import com.example.springapp.service.DriverLocationService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/driver-location")
public class DriverLocationController {

    private final DriverLocationService driverLocationService;

    public DriverLocationController(DriverLocationService driverLocationService) {
        this.driverLocationService = driverLocationService;
    }

    // 🚗 DRIVER sends live location
    @PostMapping("/{rideId}")
    public void updateLocation(
            @PathVariable String rideId,
            @RequestBody DriverLocation location,
            Authentication auth
    ) {
        driverLocationService.updateLocation(
                rideId,
                location.getLatitude(),
                location.getLongitude()
        );
    }

    // 👤 USER fetches driver location
    @GetMapping("/{rideId}")
    public DriverLocation getLocation(@PathVariable String rideId) {
        return driverLocationService.getLocationByRideId(rideId).orElse(null);
    }
}