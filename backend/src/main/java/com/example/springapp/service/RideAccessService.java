package com.example.springapp.service;

import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Central place for ride-level authorization checks (owner / assigned driver).
 * Controllers and services call these helpers instead of trusting a ride id.
 */
@Service
public class RideAccessService {

    private final RideRepository rideRepository;
    private final DriverRepository driverRepository;

    public RideAccessService(RideRepository rideRepository, DriverRepository driverRepository) {
        this.rideRepository = rideRepository;
        this.driverRepository = driverRepository;
    }

    public Ride getRideOrThrow(String rideId) {
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found"));
    }

    /**
     * Ensures the authenticated driver (resolved by email or phone) is the
     * driver assigned to the ride.
     */
    public Ride assertDriverOwnsRide(String rideId, String driverIdentifier) {
        Ride ride = getRideOrThrow(rideId);
        Driver driver = driverRepository.findByEmail(driverIdentifier)
                .or(() -> driverRepository.findByPhone(driverIdentifier))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Driver profile not found"));

        if (ride.getDriver() == null
                || ride.getDriver().getId() == null
                || !ride.getDriver().getId().equals(driver.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not the driver assigned to this ride"
            );
        }
        return ride;
    }

    /**
     * Allows the ride's customer, the ride's assigned driver, or an admin.
     */
    public void assertCanViewRide(String rideId, String identifier, boolean isAdmin) {
        Ride ride = getRideOrThrow(rideId);
        if (isAdmin) {
            return;
        }
        if (isRideUser(ride, identifier) || isRideDriver(ride, identifier)) {
            return;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have access to this ride");
    }

    public boolean isRideUser(Ride ride, String identifier) {
        if (identifier == null) {
            return false;
        }
        User user = ride.getUser();
        if (user != null) {
            if (user.getPhone() != null && user.getPhone().equals(identifier)) {
                return true;
            }
            if (user.getEmail() != null && user.getEmail().equalsIgnoreCase(identifier)) {
                return true;
            }
        }
        return ride.getUserEmail() != null && ride.getUserEmail().equalsIgnoreCase(identifier);
    }

    public boolean isRideDriver(Ride ride, String identifier) {
        if (identifier == null) {
            return false;
        }
        Driver driver = ride.getDriver();
        if (driver != null) {
            if (driver.getPhone() != null && driver.getPhone().equals(identifier)) {
                return true;
            }
            if (driver.getEmail() != null && driver.getEmail().equalsIgnoreCase(identifier)) {
                return true;
            }
        }
        return ride.getDriverEmail() != null && ride.getDriverEmail().equalsIgnoreCase(identifier);
    }
}
