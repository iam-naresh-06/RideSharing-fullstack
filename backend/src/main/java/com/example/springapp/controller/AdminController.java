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
    
}