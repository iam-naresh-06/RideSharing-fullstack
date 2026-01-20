package com.example.springapp.repository;

import com.example.springapp.entity.DriverLocation;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface DriverLocationRepository 
    extends MongoRepository<DriverLocation, String> {
    // Repository logic will go here
    Optional<DriverLocation> findByRideId(String rideId);
}
