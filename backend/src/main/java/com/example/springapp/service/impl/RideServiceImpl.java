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
import com.example.springapp.service.RideAccessService;
import com.example.springapp.service.RideService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class RideServiceImpl implements RideService {

    private static final Logger log = LoggerFactory.getLogger(RideServiceImpl.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final com.example.springapp.service.WalletService walletService;
    private final com.example.springapp.service.PricingService pricingService;
    private final RideAccessService rideAccessService;

    public RideServiceImpl(
            RideRepository rideRepository,
            UserRepository userRepository,
            DriverRepository driverRepository,
            com.example.springapp.service.WalletService walletService,
            com.example.springapp.service.PricingService pricingService,
            RideAccessService rideAccessService
    ) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.walletService = walletService;
        this.pricingService = pricingService;
        this.rideAccessService = rideAccessService;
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
        ride.setPaymentMethod(request.getPaymentMethod().trim().toUpperCase(Locale.ROOT));

        // ===== RELATION & DENORMALIZED FIELDS =====
        ride.setUser(user); // also stores the account key (email, else phone) in userEmail

        // ===== OTP GENERATION =====
        String otp = String.format("%04d", SECURE_RANDOM.nextInt(10000));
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
                .map(ride -> toDto(ride, false))
                .collect(Collectors.toList());
    }

    @Override
    public List<RideResponseDto> getAvailableRides() {
        return rideRepository.findByStatus(RideStatus.REQUESTED)
                .stream()
                .map(ride -> toDto(ride, false))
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

        return toDto(rideRepository.save(ride), false);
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
            if (ride.getDriver() == null
                    || ride.getDriver().getId() == null
                    || !ride.getDriver().getId().equals(driver.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized driver");
            }
            ride.setDriver(driver); // Ensure driver is set
            ride.setStatus(RideStatus.ACCEPTED);
        } else {
            throw new RuntimeException("Ride not available");
        }

        return toDto(rideRepository.save(ride), false);
    }

    @Override
    public RideResponseDto cancelRide(String rideId, String userEmail) {
        Ride ride = getRide(rideId);

        // Verify owner (supports email accounts, phone-only OTP accounts and admins)
        if (!rideAccessService.isRideUser(ride, userEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized: You do not own this ride");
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

        return toDto(rideRepository.save(ride), false);
    }

    @Override
    public RideResponseDto startRide(String rideId, String driverEmail, String otp) {

        Ride ride = validateDriverRide(rideId, driverEmail, RideStatus.ACCEPTED);

        // Verify OTP (constant-time comparison)
        if (!otpMatches(ride.getOtp(), otp)) {
            throw new RuntimeException("Invalid OTP. Please ask the user for the correct code.");
        }

        ride.setStatus(RideStatus.STARTED);
        ride.setStartedAt(LocalDateTime.now());

        return toDto(rideRepository.save(ride), false);
    }

    @Override
    public RideResponseDto completeRide(String rideId, String driverEmail) {

        // Only the assigned driver may complete the ride, and only once started.
        Ride ride = validateDriverRide(rideId, driverEmail, RideStatus.STARTED);

        ride.setStatus(RideStatus.COMPLETED);
        ride.setCompletedAt(LocalDateTime.now());
        
        // Handle Wallet Payment
        double fare = ride.getFare();
        String userAccount = accountKey(ride.getUser() != null ? ride.getUser().getEmail() : null,
                ride.getUser() != null ? ride.getUser().getPhone() : null, ride.getUserEmail());
        String driverAccount = accountKey(ride.getDriver() != null ? ride.getDriver().getEmail() : null,
                ride.getDriver() != null ? ride.getDriver().getPhone() : null, ride.getDriverEmail());

        try {
            if ("WALLET".equalsIgnoreCase(ride.getPaymentMethod()) && userAccount != null && driverAccount != null) {
                // Deduct from User
                walletService.deductBalance(userAccount, fare);
                // Add to Driver
                walletService.addBalance(driverAccount, fare);
            } else if (!"WALLET".equalsIgnoreCase(ride.getPaymentMethod())) {
                log.info("Payment method is {}. Skipping wallet deduction for ride {}.", ride.getPaymentMethod(), rideId);
            } else {
                log.warn("Cannot settle wallet for ride {}: missing user or driver account key", rideId);
            }
        } catch (Exception e) {
            // Log error but allow ride completion (Post-payment settlement model)
            log.error("WALLET TRANSACTION FAILED for Ride {}: {}", rideId, e.getMessage(), e);
        }

        return toDto(rideRepository.save(ride), false);
    }

    @Override
    public void triggerSos(String rideId, String identifier, boolean isAdmin) {
        // Only the ride's user, its assigned driver, or an admin may trigger SOS.
        Ride ride = rideAccessService.getRideOrThrow(rideId);
        if (!isAdmin
                && !rideAccessService.isRideUser(ride, identifier)
                && !rideAccessService.isRideDriver(ride, identifier)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have access to this ride");
        }

        log.warn("SOS TRIGGERED for ride {}. User: {}, Driver: {}, Route: {} -> {}",
                rideId,
                ride.getUser() != null ? ride.getUser().getName() : ride.getUserEmail(),
                ride.getDriver() != null ? ride.getDriver().getName() : ride.getDriverEmail(),
                ride.getPickupAddress(),
                ride.getDropAddress());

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
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found"));
    }

    private Driver getDriver(String identifier) {
        return driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));
    }

    private boolean otpMatches(String storedOtp, String providedOtp) {
        if (storedOtp == null || providedOtp == null) {
            return false;
        }
        return MessageDigest.isEqual(
                storedOtp.getBytes(StandardCharsets.UTF_8),
                providedOtp.getBytes(StandardCharsets.UTF_8)
        );
    }

    private Ride validateDriverRide(String rideId, String driverIdentifier, RideStatus requiredStatus) {

        Ride ride = getRide(rideId);
        Driver driver = getDriver(driverIdentifier);

        // Compare by ID so phone-only drivers (no email on file) are handled too.
        if (ride.getDriver() == null
                || ride.getDriver().getId() == null
                || !ride.getDriver().getId().equals(driver.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized driver");
        }

        if (ride.getStatus() != requiredStatus) {
            throw new RuntimeException("Invalid ride state");
        }

        return ride;
    }

    /**
     * Wallet keys use the same principal the client authenticates with: email
     * when present (password login), otherwise phone (OTP login).
     */
    private String accountKey(String email, String phone, String fallbackEmail) {
        if (email != null && !email.isBlank()) {
            return email;
        }
        if (phone != null && !phone.isBlank()) {
            return phone;
        }
        return fallbackEmail;
    }

    private RideResponseDto toDto(Ride ride) {
        return toDto(ride, true);
    }

    private RideResponseDto toDto(Ride ride, boolean includeOtp) {

        RideResponseDto dto = new RideResponseDto();

        dto.setId(ride.getId());

        if (ride.getUser() != null) {
            dto.setUserName(ride.getUser().getName());
            dto.setUserPhone(ride.getUser().getPhone());
            dto.setUserRating(ride.getUser().getAverageRating());
            dto.setUserProfilePicture(ride.getUser().getProfilePicture());
        }

        dto.setUserEmail(ride.getUser() != null
                ? accountKey(ride.getUser().getEmail(), ride.getUser().getPhone(), ride.getUserEmail())
                : ride.getUserEmail());
        dto.setDriverEmail(ride.getDriver() != null
                ? accountKey(ride.getDriver().getEmail(), ride.getDriver().getPhone(), ride.getDriverEmail())
                : ride.getDriverEmail());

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
        // The start OTP belongs to the rider; driver/admin-facing listings must not leak it.
        if (includeOtp) {
            dto.setOtp(ride.getOtp());
        }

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