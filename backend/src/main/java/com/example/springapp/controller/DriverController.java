package com.example.springapp.controller;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.service.DriverService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin("http://localhost:3000")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    // 1️⃣ Register Driver (PUBLIC)
    @PostMapping("/register")
    public DriverDto registerDriver(@RequestBody CreateDriverRequest request) {
        return driverService.registerDriver(request);
    }
    
    @PostMapping(value = "/submit-registration", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public DriverDto submitRegistration(
            Authentication authentication,
            @RequestParam("name") String name,
            @RequestParam("vehicleNumber") String vehicleNumber,
            @RequestParam("license") org.springframework.web.multipart.MultipartFile license,
            @RequestParam("rc") org.springframework.web.multipart.MultipartFile rc
    ) {
        return driverService.submitRegistrationDetails(
                authentication.getName(),
                name,
                vehicleNumber,
                license,
                rc
        );
    }

    // 2️⃣ Toggle availability (JWT BASED)
    @PostMapping("/availability/{status}")
    public void updateAvailability(
            @PathVariable DriverAvailability status,
            Authentication authentication
    ) {
        String identifier = authentication.getName();
        driverService.updateAvailabilityByIdentifier(identifier, status);
    }

    // 3️⃣ Get logged-in driver profile
    @GetMapping("/me")
    public DriverDto getMyProfile(Authentication authentication) {
        String identifier = authentication.getName();
        return driverService.getDriverByIdentifier(identifier);
    }

    // ⛔ Optional (admin/debug)
    @GetMapping("/availability/{status}")
    public List<DriverDto> getDriversByAvailability(
            @PathVariable DriverAvailability status
    ) {
        return driverService.getDriversByAvailability(status);
    }

    @PostMapping("/logout")
    public void logoutDriver(Authentication authentication) {

        String identifier = authentication.getName();

        driverService.updateAvailabilityByIdentifier(
                identifier,
                DriverAvailability.UNAVAILABLE
        );
    }

    @PutMapping("/me")
    public DriverDto updateMyProfile(
            @RequestBody com.example.springapp.dto.UpdateProfileRequest request,
            org.springframework.security.core.Authentication authentication
    ) {
        return driverService.updateDriverProfile(authentication.getName(), request);
    }

    @PostMapping("/location/{rideId}")
    public void updateLocation(
            @PathVariable String rideId,
            @RequestParam double lat,
            @RequestParam double lng
    ) {
        driverService.updateDriverLocation(rideId, lat, lng);
    }
}