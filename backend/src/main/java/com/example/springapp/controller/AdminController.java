package com.example.springapp.controller;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.service.AdminService;
import com.example.springapp.service.DriverService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/admin")
@CrossOrigin("http://localhost:3000")
public class AdminController {

    private final AdminService adminService;
    private final DriverService driverService;

    public AdminController(AdminService adminService, DriverService driverService) {
        this.adminService = adminService;
        this.driverService = driverService;
    }

    // 📊 Analytics
    @GetMapping("/analytics")
    public AdminAnalyticsDto getAnalytics() {
        return adminService.getAnalytics();
    }

    @GetMapping("/analytics/revenue-over-time")
    public List<com.example.springapp.dto.DailyMetricDto> getRevenueOverTime(@RequestParam(defaultValue = "30") int days) {
        return adminService.getRevenueOverTime(days);
    }

    @GetMapping("/analytics/rides-over-time")
    public List<com.example.springapp.dto.DailyMetricDto> getRidesOverTime(@RequestParam(defaultValue = "30") int days) {
        return adminService.getRidesOverTime(days);
    }


    // 🚕 All rides
    @GetMapping("/rides")
    public List<RideResponseDto> getAllRides() {
        return adminService.getAllRides();
    }

    // 🚖 All drivers
    @GetMapping("/drivers")
    public List<DriverDto> getAllDrivers() {
        return adminService.getAllDrivers();
    }

    @PostMapping("/drivers/{id}/toggle")
    public void toggleDriver(@PathVariable String id) {
        driverService.toggleDriverStatus(id);
    }

    @PostMapping("/drivers/{id}/verify")
    public void verifyDriver(@PathVariable String id, @RequestBody java.util.Map<String, String> body) {
        String statusStr = body.get("status");
        com.example.springapp.enums.VerificationStatus status = com.example.springapp.enums.VerificationStatus.valueOf(statusStr);
        adminService.verifyDriver(id, status);
    }
    
    @GetMapping("/users/{id}")
    public org.springframework.http.ResponseEntity<com.example.springapp.dto.AdminUserDetailDto> getUserDetails(@PathVariable String id) {
        return org.springframework.http.ResponseEntity.ok(adminService.getUserDetails(id));
    }

    @GetMapping("/drivers/{id}")
    public org.springframework.http.ResponseEntity<com.example.springapp.dto.AdminDriverDetailDto> getDriverDetails(@PathVariable String id) {
        return org.springframework.http.ResponseEntity.ok(adminService.getDriverDetails(id));
    }
}