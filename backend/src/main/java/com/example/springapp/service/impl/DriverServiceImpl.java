package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.DriverService;
import com.example.springapp.service.RideAccessService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriverServiceImpl implements DriverService {

    private final DriverRepository driverRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.example.springapp.service.FileStorageService fileStorageService;
    private final RideAccessService rideAccessService;

    public DriverServiceImpl(
            DriverRepository driverRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            com.example.springapp.service.FileStorageService fileStorageService,
            RideAccessService rideAccessService
    ) {
        this.driverRepository = driverRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.fileStorageService = fileStorageService;
        this.rideAccessService = rideAccessService;
    }

    @Override
    public DriverDto registerDriver(CreateDriverRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already in use");
        }

        if (userRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Phone number already in use");
        }

        // 1️⃣ CREATE AUTH USER (for login)
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(UserRole.DRIVER);
        user.setEnabled(true);

        userRepository.save(user);

        // 2️⃣ CREATE DRIVER PROFILE
        Driver driver = new Driver();
        driver.setName(request.getName());
        driver.setEmail(request.getEmail());
        driver.setPassword(user.getPassword()); // SAME HASHED PASSWORD
        driver.setPhone(request.getPhone());
        driver.setVehicleNumber(request.getVehicleNumber());
        driver.setAvailability(DriverAvailability.UNAVAILABLE);
        driver.setEnabled(true);
        return mapToDto(driverRepository.save(driver));
    }

    @Override
    public DriverDto getDriverById(String driverid) {
        return mapToDto(
                driverRepository.findById(driverid)
                        .orElseThrow(() ->
                                new RuntimeException("Driver not found with id " + driverid))
        );
    }

    @Override
    public List<DriverDto> getAllDrivers() {
        return driverRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<DriverDto> getDriversByAvailability(DriverAvailability availability) {
        return driverRepository.findByAvailability(availability)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public DriverDto updateAvailability(String driverId, DriverAvailability availability) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() ->
                        new RuntimeException("Driver not found with id " + driverId));

        driver.setAvailability(availability);
        return mapToDto(driverRepository.save(driver));
    }

    @Override
    @Transactional
    public void updateAvailabilityByIdentifier(String identifier, DriverAvailability availability) {

        Driver driver = driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        driver.setAvailability(availability);
        driverRepository.save(driver);
    }

    @Override
    public DriverDto getDriverByIdentifier(String identifier) {
        Driver driver = driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        return mapToDto(driver);
    }

    @Override
    @Transactional
    public void toggleDriverStatus(String driverid){
        Driver driver = driverRepository.findById(driverid)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setEnabled(!driver.isEnabled());
        driverRepository.save(driver); // Explicit save for MongoDB
    }

    private DriverDto mapToDto(Driver driver) {
        return new DriverDto(
                driver.getId(),
                driver.getName(),
                driver.getEmail(),
                driver.getPhone(),
                driver.getVehicleNumber(),
                driver.getAvailability(),
                driver.isEnabled(),
                driver.getAverageRating(),
                driver.getTotalRatings(),
                driver.getProfilePicture(),
                driver.getLatitude(),
                driver.getLongitude(),
                driver.getVerificationStatus(),
                driver.getDrivingLicenseUrl(),
                driver.getVehicleRcUrl(),
                driver.getAadharNumber(),
                driver.getLicenseNumber(),
                driver.getRcNumber(),

                driver.getAadharUrl(),
                driver.getVehicleType(),
                driver.getVehicleModel()
        );
    }
    @Override
    @Transactional
    public DriverDto updateDriverProfile(String identifier, com.example.springapp.dto.UpdateProfileRequest request) {
        // 1. Update Driver Entity
        Driver driver = driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (request.getName() != null && !request.getName().isEmpty()) {
            driver.setName(request.getName());
        }
        if (request.getPhone() != null && !request.getPhone().isEmpty()) {
            driver.setPhone(request.getPhone());
        }
        if (request.getProfilePicture() != null && !request.getProfilePicture().isEmpty()) {
            driver.setProfilePicture(request.getProfilePicture());
        }
        if (request.getVehicleNumber() != null && !request.getVehicleNumber().isEmpty()) {
            driver.setVehicleNumber(request.getVehicleNumber());
        }
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
             if (!request.getEmail().equals(driver.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
                 throw new RuntimeException("Email already in use");
             }
             driver.setEmail(request.getEmail());
        }
        Driver savedDriver = driverRepository.save(driver);

        // 2. Update Linked User Entity (to keep them in sync)
        userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .ifPresent(user -> {
            boolean changed = false;
            if (request.getName() != null && !request.getName().isEmpty()) {
                user.setName(request.getName());
                changed = true;
            }
            if (request.getPhone() != null && !request.getPhone().isEmpty()) {
                user.setPhone(request.getPhone());
                changed = true;
            }
            if (request.getProfilePicture() != null && !request.getProfilePicture().isEmpty()) {
                user.setProfilePicture(request.getProfilePicture());
                changed = true;
            }
            if (request.getEmail() != null && !request.getEmail().isEmpty()) {
                user.setEmail(request.getEmail());
                changed = true;
            }
            if (changed) {
                userRepository.save(user);
            }
        });

        return mapToDto(savedDriver);
    }

    @Override
    public void updateDriverLocation(String identifier, String rideId, double lat, double lng) {
        // Only the driver assigned to this ride may push its location.
        rideAccessService.assertDriverOwnsRide(rideId, identifier);

        com.example.springapp.entity.Driver driver = driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));

        driver.setLatitude(lat);
        driver.setLongitude(lng);
        driverRepository.save(driver);
    }

    @Override
    @Transactional
    public DriverDto submitRegistrationDetails(
            String identifier,
            String name,
            String email, // Added email
            String vehicleNumber,
            String aadharNumber,
            String licenseNumber,
            String rcNumber,
            String vehicleType,
            String vehicleModel,
            org.springframework.web.multipart.MultipartFile license,
            org.springframework.web.multipart.MultipartFile rc,
            org.springframework.web.multipart.MultipartFile aadharCard
    ) {
        Driver driver = driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (name != null && !name.isEmpty()) driver.setName(name);
        
        // Handle Email Update during Registration (if provided)
        if (email != null && !email.isEmpty() && !email.equals(driver.getEmail())) {
             if (userRepository.existsByEmail(email)) {
                 throw new RuntimeException("Email already in use by another account");
             }
             driver.setEmail(email);
             
             // Sync User
             userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .ifPresent(u -> {
                    u.setEmail(email);
                    userRepository.save(u);
                });
        }

        if (vehicleNumber != null && !vehicleNumber.isEmpty()) driver.setVehicleNumber(vehicleNumber);
        
        if (aadharNumber != null && !aadharNumber.isEmpty()) driver.setAadharNumber(aadharNumber);
        if (licenseNumber != null && !licenseNumber.isEmpty()) driver.setLicenseNumber(licenseNumber);
        if (rcNumber != null && !rcNumber.isEmpty()) driver.setRcNumber(rcNumber);
        
        if (vehicleType != null && !vehicleType.isEmpty()) driver.setVehicleType(vehicleType);
        if (vehicleModel != null && !vehicleModel.isEmpty()) driver.setVehicleModel(vehicleModel);

        if (license != null && !license.isEmpty()) {
            String licenseFile = fileStorageService.storeFile(license);
            driver.setDrivingLicenseUrl(licenseFile);
        }

        if (rc != null && !rc.isEmpty()) {
            String rcFile = fileStorageService.storeFile(rc);
            driver.setVehicleRcUrl(rcFile);
        }

        if (aadharCard != null && !aadharCard.isEmpty()) {
            String aadharFile = fileStorageService.storeFile(aadharCard);
            driver.setAadharUrl(aadharFile);
        }
        
        driver.setVerificationStatus(com.example.springapp.enums.VerificationStatus.PENDING);

        return mapToDto(driverRepository.save(driver));
    }
}
