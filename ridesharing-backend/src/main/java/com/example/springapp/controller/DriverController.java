package com.example.springapp.controller;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.service.DriverService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import com.example.springapp.enums.DriverAvailability;



import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin("http://localhost:3000")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    // 1️⃣ Register a new driver
    @PostMapping("/register")
    public DriverDto registerDriver(@RequestBody CreateDriverRequest request) {
        return driverService.registerDriver(request);
    }

    // 2️⃣ Get driver by ID
    @GetMapping("/{id}")
    public DriverDto getDriverById(@PathVariable Long id) {
        return driverService.getDriverById(id);
    }

    // 3️⃣ Get all drivers
    @GetMapping
    public List<DriverDto> getAllDrivers() {
        return driverService.getAllDrivers();
    }

    // 4️⃣ Get drivers by availability
    @GetMapping("/availability/{status}")
    public List<DriverDto> getDriversByAvailability(
            @PathVariable DriverAvailability status) {
        return driverService.getDriversByAvailability(status);
    }

    // 5️⃣ Update driver availability
    @PatchMapping("/{id}/availability")
    public DriverDto updateAvailability(
            @PathVariable Long id,
            @RequestParam DriverAvailability status) {
        return driverService.updateAvailability(id, status);
    }

    @PutMapping("/{id}/availability")
    public DriverDto updateAvailability(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        DriverAvailability availability =
                DriverAvailability.valueOf(body.get("availability"));

        return driverService.updateAvailability(id, availability);
    }
}

