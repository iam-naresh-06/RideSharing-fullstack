package com.example.springapp.repository;

import com.example.springapp.entity.DriverLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DriverLocationRepository 
    extends JpaRepository<DriverLocation, Long> {
    // Repository logic will go here
    Optional<DriverLocation> findByRideId(Long rideId);
}

