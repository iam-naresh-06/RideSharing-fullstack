package com.example.springapp.controller;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.service.DriverService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    // 1️⃣ Register Driver (PUBLIC)
    @PostMapping("/register")
    public DriverDto registerDriver(@Valid @RequestBody CreateDriverRequest request) {
        return driverService.registerDriver(request);
    }
    
    @PostMapping(value = "/submit-registration", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public DriverDto submitRegistration(
            Authentication authentication,
            @RequestParam("name") String name,
            @RequestParam("email") String email, // ADDED EMAIL
            @RequestParam("vehicleNumber") String vehicleNumber,
            @RequestParam("aadharNumber") String aadharNumber,
            @RequestParam("licenseNumber") String licenseNumber,
            @RequestParam("rcNumber") String rcNumber,
            @RequestParam(value = "vehicleType", required = false) String vehicleType,
            @RequestParam(value = "vehicleModel", required = false) String vehicleModel,
            @RequestParam("license") org.springframework.web.multipart.MultipartFile license,
            @RequestParam("rc") org.springframework.web.multipart.MultipartFile rc,
            @RequestParam("aadharCard") org.springframework.web.multipart.MultipartFile aadharCard
    ) {
        System.out.println("DEBUG REGISTRATION: Type=" + vehicleType + ", Model=" + vehicleModel);
        return driverService.submitRegistrationDetails(
                authentication.getName(),
                name,
                email, // PASS EMAIL
                vehicleNumber,
                aadharNumber,
                licenseNumber,
                rcNumber,
                vehicleType,
                vehicleModel,
                license,
                rc,
                aadharCard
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