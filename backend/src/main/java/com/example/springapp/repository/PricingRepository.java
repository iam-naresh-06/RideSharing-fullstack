package com.example.springapp.repository;

import com.example.springapp.entity.PricingSettings;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PricingRepository extends MongoRepository<PricingSettings, String> {
    Optional<PricingSettings> findByVehicleType(String vehicleType);
    boolean existsByVehicleType(String vehicleType);
}
