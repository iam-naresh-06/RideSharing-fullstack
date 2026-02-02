package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.RideService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RideServiceImpl implements RideService {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final com.example.springapp.service.WalletService walletService;
    private final com.example.springapp.service.PricingService pricingService;

    public RideServiceImpl(
            RideRepository rideRepository,
            UserRepository userRepository,
            DriverRepository driverRepository,
            com.example.springapp.service.WalletService walletService,
            com.example.springapp.service.PricingService pricingService
    ) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.walletService = walletService;
        this.pricingService = pricingService;
    }

    /* ================= USER ================= */

    @Override
    public RideResponseDto requestRide(CreateRideRequest request, String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .or(() -> userRepository.findByPhone(userEmail))
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

        Ride ride = new Ride();

        // ===== PICKUP =====
        ride.setPickupLocation(
                request.getPickupLocation() != null && !request.getPickupLocation().isBlank()
                        ? request.getPickupLocation()
                        : request.getPickupAddress()
        );
        ride.setPickupLat(request.getPickupLat());
        ride.setPickupLng(request.getPickupLng());
        ride.setPickupAddress(request.getPickupAddress());

        // ===== DROP =====
        ride.setDropLocation(
                request.getDropLocation() != null && !request.getDropLocation().isBlank()
                        ? request.getDropLocation()
                        : request.getDropAddress()
        );
        ride.setDropLat(request.getDropLat());
        ride.setDropLng(request.getDropLng());
        ride.setDropAddress(request.getDropAddress());

        // ===== META =====
        ride.setDistance(request.getDistance());
        
        // SECURE CALCULATION (Backend overrides frontend fare)
        double calculatedFare = pricingService.calculateFare(request.getVehicleType().name(), request.getDistance());
        ride.setFare(calculatedFare);
        
        ride.setVehicleType(request.getVehicleType());
        ride.setPaymentMethod(request.getPaymentMethod());

        // ===== RELATION & DENORMALIZED FIELDS =====
        ride.setUser(user);
        ride.setUserEmail(user.getEmail());

        // ===== OTP GENERATION =====
        String otp = String.format("%04d", new java.util.Random().nextInt(10000));
        ride.setOtp(otp);

        ride.setStatus(RideStatus.REQUESTED);
        ride.setCreatedAt(LocalDateTime.now());

        return toDto(rideRepository.save(ride));
    }

    @Override
    public double estimateFare(String vehicleType, double distance) {
        return pricingService.calculateFare(vehicleType, distance);
    }

    @Override
    public List<RideResponseDto> getUserRidesByEmail(String email) {
        return rideRepository.findByUserEmail(email)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    /* ================= DRIVER ================= */

    @Override
    public List<RideResponseDto> getDriverRidesByEmail(String email) {
        return rideRepository.findByDriverEmail(email)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<RideResponseDto> getAvailableRides() {
        return rideRepository.findByStatus(RideStatus.REQUESTED)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public RideResponseDto assignDriverByEmail(String rideId, String driverEmail) {

        Ride ride = getRide(rideId);
        Driver driver = getDriver(driverEmail);

        if (ride.getStatus() != RideStatus.REQUESTED) {
            throw new RuntimeException("Ride not available");
        }

        ride.setDriver(driver);
        ride.setStatus(RideStatus.ASSIGNED);

        return toDto(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto acceptRide(String rideId, String driverEmail) {
        Ride ride = getRide(rideId);
        Driver driver = getDriver(driverEmail);

        if (ride.getStatus() == RideStatus.REQUESTED) {
            // Assign and Accept
            ride.setDriver(driver);
            ride.setStatus(RideStatus.ACCEPTED);
        } else if (ride.getStatus() == RideStatus.ASSIGNED) {
            // Only assigned driver can accept
            if (ride.getDriver() != null && !ride.getDriver().getEmail().equals(driverEmail)) {
                throw new RuntimeException("Unauthorized driver");
            }
            ride.setDriver(driver); // Ensure driver is set
            ride.setStatus(RideStatus.ACCEPTED);
        } else {
            throw new RuntimeException("Ride not available");
        }

        return toDto(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto cancelRide(String rideId, String userEmail) {
        Ride ride = getRide(rideId);

        // Verify Owner
        String rideUserEmail = ride.getUser() != null ? ride.getUser().getEmail() : ride.getUserEmail();
        if (!rideUserEmail.equals(userEmail)) {
            throw new RuntimeException("Unauthorized: You do not own this ride");
        }

        // Verify Status
        if (ride.getStatus() != RideStatus.REQUESTED && 
            ride.getStatus() != RideStatus.ASSIGNED && 
            ride.getStatus() != RideStatus.ACCEPTED) {
            throw new RuntimeException("Cannot cancel ride in current state: " + ride.getStatus());
        }

        ride.setStatus(RideStatus.CANCELLED);
        // We usually don't delete the ride, just mark cancelled.
        // If refund needed, handle wallet here.
        
        return toDto(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto declineRide(String rideId, String driverEmail) {

        Ride ride = validateDriverRide(rideId, driverEmail, RideStatus.ASSIGNED);

        ride.setDriver(null);
        ride.setStatus(RideStatus.REQUESTED);

        return toDto(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto startRide(String rideId, String driverEmail, String otp) {

        Ride ride = validateDriverRide(rideId, driverEmail, RideStatus.ACCEPTED);

        // Verify OTP
        if (ride.getOtp() == null || !ride.getOtp().equals(otp)) {
            throw new RuntimeException("Invalid OTP. Please ask the user for the correct code.");
        }

        ride.setStatus(RideStatus.STARTED);
        ride.setStartedAt(LocalDateTime.now());

        return toDto(rideRepository.save(ride));
    }

    @Override
    public RideResponseDto completeRide(String rideId) {

        Ride ride = getRide(rideId);

        if (ride.getStatus() != RideStatus.STARTED) {
            throw new RuntimeException("Ride not started");
        }

        ride.setStatus(RideStatus.COMPLETED);
        ride.setCompletedAt(LocalDateTime.now());
        
        // Handle Wallet Payment
        double fare = ride.getFare();
        String userEmail = ride.getUser() != null ? ride.getUser().getEmail() : ride.getUserEmail();
        String driverEmail = ride.getDriver() != null ? ride.getDriver().getEmail() : ride.getDriverEmail();

        try {
            if ("WALLET".equalsIgnoreCase(ride.getPaymentMethod())) {
                // Deduct from User
                walletService.deductBalance(userEmail, fare);
                // Add to Driver
                walletService.addBalance(driverEmail, fare);
            } else {
                System.out.println("Payment Method is " + ride.getPaymentMethod() + ". Skipping wallet deduction.");
            }
        } catch (Exception e) {
            // Log error but allow ride completion (Post-payment settlement model)
            System.err.println("WALLET TRANSACTION FAILED for Ride " + rideId + ": " + e.getMessage());
        }

        return toDto(rideRepository.save(ride));
    }

    @Override
    public void triggerSos(String rideId) {
        Ride ride = getRide(rideId);
        // Log Emergency
        System.err.println("!!! SOS TRIGGERED FOR RIDE ID: " + rideId + " !!!");
        System.err.println("User: " + (ride.getUser() != null ? ride.getUser().getName() : ride.getUserEmail()));
        System.err.println("Driver: " + (ride.getDriver() != null ? ride.getDriver().getName() : ride.getDriverEmail()));
        System.err.println("Location: " + ride.getPickupAddress() + " -> " + ride.getDropAddress());
        
        // Update Flag
        ride.setSosTriggered(true);
        rideRepository.save(ride);
    }

    @Override
    public List<RideResponseDto> getAllRides() {
        return rideRepository.findAll()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    /* ================= HELPERS ================= */

    private Ride getRide(String id) {
        return rideRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
    }

    private Driver getDriver(String identifier) {
        return driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("Driver not found"));
    }

    private Ride validateDriverRide(String rideId, String driverEmail, RideStatus requiredStatus) {

        Ride ride = getRide(rideId);

        if (ride.getDriver() == null ||
                !ride.getDriver().getEmail().equals(driverEmail)) {
            throw new RuntimeException("Unauthorized driver");
        }

        if (ride.getStatus() != requiredStatus) {
            throw new RuntimeException("Invalid ride state");
        }

        return ride;
    }

    private RideResponseDto toDto(Ride ride) {

        RideResponseDto dto = new RideResponseDto();

        dto.setId(ride.getId());

        if (ride.getUser() != null) {
            dto.setUserName(ride.getUser().getName());
            dto.setUserPhone(ride.getUser().getPhone());
            dto.setUserRating(ride.getUser().getAverageRating());
            dto.setUserProfilePicture(ride.getUser().getProfilePicture());
        }

        dto.setUserEmail(ride.getUser() != null ? ride.getUser().getEmail() : ride.getUserEmail());
        dto.setDriverEmail(
                ride.getDriver() != null ? ride.getDriver().getEmail() : ride.getDriverEmail()
        );

        if (ride.getDriver() != null) {
            dto.setDriverName(ride.getDriver().getName());
            dto.setDriverPhone(ride.getDriver().getPhone());
            dto.setVehicleNumber(ride.getDriver().getVehicleNumber());
            dto.setDriverProfilePicture(ride.getDriver().getProfilePicture());
        }

        dto.setPickupLat(ride.getPickupLat());
        dto.setPickupLng(ride.getPickupLng());
        dto.setPickupAddress(ride.getPickupAddress());

        dto.setDropLat(ride.getDropLat());
        dto.setDropLng(ride.getDropLng());
        dto.setDropAddress(ride.getDropAddress());

        dto.setDistance(ride.getDistance());
        dto.setFare(ride.getFare());

        dto.setStatus(ride.getStatus());
        dto.setVehicleType(ride.getVehicleType());
        dto.setOtp(ride.getOtp());
        
        // We might need to add paymentMethod to ResponseDto later, but for now we focus on logic.
        // Actually, let's strictly follow the plan content which didn't explicitly ask for DTO update but it helps.
        // I will assume DTO doesn't have it yet and skip adding it there to avoid compilation error if field is missing in DTO.

        dto.setCreatedAt(
                ride.getCreatedAt() != null ? ride.getCreatedAt().toEpochSecond(java.time.ZoneOffset.UTC) : null
        );

        dto.setStartedAt(
                ride.getStartedAt() != null ? ride.getStartedAt().toEpochSecond(java.time.ZoneOffset.UTC) : null
        );

        dto.setCompletedAt(
                ride.getCompletedAt() != null ? ride.getCompletedAt().toEpochSecond(java.time.ZoneOffset.UTC) : null
        );

        return dto;
    }
}