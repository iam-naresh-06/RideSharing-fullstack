package com.example.springapp.controller;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.service.AdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin("http://localhost:3000")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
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
}