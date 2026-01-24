package com.example.springapp.repository;

import com.example.springapp.entity.Driver;
import com.example.springapp.enums.DriverAvailability;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends MongoRepository<Driver, String> {

    long countByAvailability(DriverAvailability availability);

    Optional<Driver> findByEmail(String email);

    // Optional<Driver> findById(Long id); // Removed as ID is now String and handled by default

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    Optional<Driver> findByPhone(String phone);

    List<Driver> findByAvailability(DriverAvailability availability);

    List<Driver> findByEnabled(boolean enabled);

    List<Driver> findByEnabledAndAvailability(boolean enabled, DriverAvailability availability);

}
