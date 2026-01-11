package com.example.springapp.repository;

import com.example.springapp.entity.Ride;
import com.example.springapp.enums.RideStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RideRepository extends JpaRepository<Ride, Long> {

    long countByStatus(RideStatus status);

    List<Ride> findByUserId(Long userId);

    List<Ride> findByDriverId(Long driverId);

    List<Ride> findByStatus(RideStatus status);
}
