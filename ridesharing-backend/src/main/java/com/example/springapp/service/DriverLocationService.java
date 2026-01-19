package com.example.springapp.service;

import com.example.springapp.entity.DriverLocation;
import com.example.springapp.repository.DriverLocationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class DriverLocationService {

    private final DriverLocationRepository driverLocationRepository;

    public DriverLocationService(DriverLocationRepository driverLocationRepository) {
        this.driverLocationRepository = driverLocationRepository;
    }

    /**
     * 📍 Update or insert driver location for a ride
     */
    public DriverLocation updateLocation(
            String rideId,
            Double lat,
            Double lng
    ) {

        DriverLocation location = driverLocationRepository
                .findByRideId(rideId)
                .orElseGet(() -> {
                    DriverLocation dl = new DriverLocation();
                    dl.setRideId(rideId);
                    return dl;
                });

        location.setLatitude(lat);
        location.setLongitude(lng);
        location.setUpdatedAt(LocalDateTime.now());

        return driverLocationRepository.save(location);
    }

    /**
     * 🔎 Get driver location for user tracking
     */
    public Optional<DriverLocation> getLocationByRideId(String rideId) {
        return driverLocationRepository.findByRideId(rideId);
    }

    /**
     * 🧹 Cleanup after ride completion (optional but recommended)
     */
    public void deleteByRideId(String rideId) {
        driverLocationRepository.findByRideId(rideId)
                .ifPresent(driverLocationRepository::delete);
    }
}