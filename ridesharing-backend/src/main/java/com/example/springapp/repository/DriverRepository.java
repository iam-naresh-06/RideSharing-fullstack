package com.example.springapp.repository;

import com.example.springapp.entity.Driver;
import com.example.springapp.enums.DriverAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {

    long countByAvailability(DriverAvailability availability);

    Optional<Driver> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    List<Driver> findByAvailability(DriverAvailability availability);
}
