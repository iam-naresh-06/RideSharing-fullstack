package com.example.springapp.service;

import com.example.springapp.entity.DriverLocation;
import com.example.springapp.repository.DriverLocationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class DriverLocationService {

    private final DriverLocationRepository driverLocationRepository;
    private final RideAccessService rideAccessService;

    public DriverLocationService(
            DriverLocationRepository driverLocationRepository,
            RideAccessService rideAccessService
    ) {
        this.driverLocationRepository = driverLocationRepository;
        this.rideAccessService = rideAccessService;
    }

    /**
     * Updates the live location for a ride. Only the driver assigned to the
     * ride may call this.
     */
    public DriverLocation updateLocation(
            String identifier,
            String rideId,
            Double lat,
            Double lng
    ) {
        if (lat == null || lng == null
                || lat < -90 || lat > 90
                || lng < -180 || lng > 180) {
            throw new IllegalArgumentException("Invalid latitude/longitude");
        }

        rideAccessService.assertDriverOwnsRide(rideId, identifier);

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
     * Returns the driver's location for a ride. Only the ride's user, its
     * assigned driver, or an admin may read it.
     */
    public Optional<DriverLocation> getLocationByRideId(
            String rideId,
            String identifier,
            boolean isAdmin
    ) {
        rideAccessService.assertCanViewRide(rideId, identifier, isAdmin);
        return driverLocationRepository.findByRideId(rideId);
    }

    /**
     * Cleanup after ride completion.
     */
    public void deleteByRideId(String rideId) {
        driverLocationRepository.findByRideId(rideId)
                .ifPresent(driverLocationRepository::delete);
    }
}
