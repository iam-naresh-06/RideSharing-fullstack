package com.example.springapp.controller;

import com.example.springapp.entity.DriverLocation;
import com.example.springapp.security.SecurityUtils;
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

    // DRIVER sends live location (only for rides assigned to them)
    @PostMapping("/{rideId}")
    public void updateLocation(
            @PathVariable String rideId,
            @RequestBody DriverLocation location,
            Authentication auth
    ) {
        driverLocationService.updateLocation(
                auth.getName(),
                rideId,
                location.getLatitude(),
                location.getLongitude()
        );
    }

    // USER / assigned DRIVER / ADMIN fetches driver location
    @GetMapping("/{rideId}")
    public DriverLocation getLocation(@PathVariable String rideId, Authentication auth) {
        return driverLocationService
                .getLocationByRideId(rideId, auth.getName(), SecurityUtils.isAdmin(auth))
                .orElse(null);
    }
}
