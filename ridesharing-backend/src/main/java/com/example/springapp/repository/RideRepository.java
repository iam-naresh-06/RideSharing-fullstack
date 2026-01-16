package com.example.springapp.repository;

import com.example.springapp.entity.Ride;
import com.example.springapp.enums.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RideRepository extends JpaRepository<Ride, Long> {

    // ================= USER =================
    List<Ride> findByUserEmail(String email);

    // ================= DRIVER =================
    List<Ride> findByDriverEmail(String email);

    // ================= AVAILABLE RIDES =================
    List<Ride> findByStatus(RideStatus status);

    // ================= ANALYTICS =================
    long countByStatus(RideStatus status);
}