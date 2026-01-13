// DriverLocationController.java
package com.example.springapp.controller;

import com.example.springapp.entity.DriverLocation;
import com.example.springapp.repository.DriverLocationRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/driver-location")
public class DriverLocationController {

    private final DriverLocationRepository repo;

    public DriverLocationController(DriverLocationRepository repo) {
        this.repo = repo;
    }

    // 🚗 DRIVER sends live location
    @PostMapping("/{rideId}")
    public void updateLocation(
            @PathVariable Long rideId,
            @RequestBody DriverLocation location,
            Authentication auth
    ) {
        location.setRideId(rideId);
        repo.save(location);
    }

    // 👤 USER fetches driver location
    @GetMapping("/{rideId}")
    public DriverLocation getLocation(@PathVariable Long rideId) {
        return repo.findById(rideId).orElse(null);
    }
}