package com.example.springapp.service.impl;

import com.example.springapp.dto.AdminAnalyticsDto;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.dto.UserDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.entity.Ride;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    /** Newest rides first; legacy rides without a timestamp are listed last. */
    private static final Comparator<Ride> NEWEST_FIRST = Comparator.comparing(
            Ride::getCreatedAt,
            Comparator.nullsLast(Comparator.reverseOrder())
    );

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final RideRepository rideRepository;

    public AdminServiceImpl(
            UserRepository userRepository,
            DriverRepository driverRepository,
            RideRepository rideRepository
    ) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.rideRepository = rideRepository;
    }

    // ================= ANALYTICS =================

    @Override
    public AdminAnalyticsDto getAnalytics() {
        AdminAnalyticsDto dto = new AdminAnalyticsDto();

        // Basic counts
        dto.setTotalUsers(userRepository.count());
        dto.setTotalDrivers(driverRepository.count());
        dto.setTotalRides(rideRepository.count());
        dto.setCompletedRides(rideRepository.countByStatus(RideStatus.COMPLETED));
        dto.setOngoingRides(rideRepository.countByStatus(RideStatus.STARTED));
        dto.setCancelledRides(rideRepository.countByStatus(RideStatus.CANCELLED));
        dto.setAvailableDrivers(driverRepository.countByAvailability(DriverAvailability.AVAILABLE));
        dto.setBusyDrivers(driverRepository.countByAvailability(DriverAvailability.UNAVAILABLE));

        // Revenue metrics
        List<Ride> completedRides = rideRepository.findByStatus(RideStatus.COMPLETED);
        double totalRevenue = completedRides.stream()
                .mapToDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                .sum();
        dto.setTotalRevenue(totalRevenue);

        // Today's revenue
        java.time.LocalDateTime startOfDay = java.time.LocalDateTime.now().toLocalDate().atStartOfDay();
        double todayRevenue = completedRides.stream()
                .filter(r -> r.getCompletedAt() != null && r.getCompletedAt().isAfter(startOfDay))
                .mapToDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                .sum();
        dto.setTodayRevenue(todayRevenue);

        // Month's revenue
        java.time.LocalDateTime startOfMonth = java.time.LocalDateTime.now().withDayOfMonth(1).toLocalDate().atStartOfDay();
        double monthRevenue = completedRides.stream()
                .filter(r -> r.getCompletedAt() != null && r.getCompletedAt().isAfter(startOfMonth))
                .mapToDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                .sum();
        dto.setMonthRevenue(monthRevenue);

        // Rating analytics
        List<com.example.springapp.entity.User> allUsers = userRepository.findAll();
        List<Driver> allDrivers = driverRepository.findAll();

        double avgUserRating = allUsers.stream()
                .filter(u -> u.getTotalRatings() != null && u.getTotalRatings() > 0)
                .mapToDouble(u -> u.getAverageRating() != null ? u.getAverageRating() : 0.0)
                .average()
                .orElse(0.0);
        dto.setAverageUserRating(avgUserRating);

        double avgDriverRating = allDrivers.stream()
                .filter(d -> d.getTotalRatings() != null && d.getTotalRatings() > 0)
                .mapToDouble(d -> d.getAverageRating() != null ? d.getAverageRating() : 0.0)
                .average()
                .orElse(0.0);
        dto.setAverageDriverRating(avgDriverRating);

        long totalRatings = allUsers.stream()
                .mapToLong(u -> u.getTotalRatings() != null ? u.getTotalRatings() : 0)
                .sum() +
                allDrivers.stream()
                        .mapToLong(d -> d.getTotalRatings() != null ? d.getTotalRatings() : 0)
                        .sum();
        dto.setTotalRatings(totalRatings);

        long lowRatedDrivers = allDrivers.stream()
                .filter(d -> d.getTotalRatings() != null && d.getTotalRatings() > 0)
                .filter(d -> d.getAverageRating() != null && d.getAverageRating() < 3.0)
                .count();
        dto.setLowRatedDriversCount(lowRatedDrivers);

        // Ride statistics
        if (!completedRides.isEmpty()) {
            double avgDistance = completedRides.stream()
                    .mapToDouble(r -> r.getDistance() != null ? r.getDistance() : 0.0)
                    .average()
                    .orElse(0.0);
            dto.setAverageRideDistance(avgDistance);

            double avgFare = completedRides.stream()
                    .mapToDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                    .average()
                    .orElse(0.0);
            dto.setAverageFare(avgFare);
        }

        long totalRides = dto.getTotalRides();
        double completionRate = totalRides > 0 
                ? (dto.getCompletedRides() * 100.0) / totalRides 
                : 0.0;
        dto.setCompletionRate(completionRate);

        // User/Driver metrics
        long activeUsers = allUsers.stream()
                .filter(com.example.springapp.entity.User::isEnabled)
                .count();
        dto.setActiveUsers(activeUsers);

        long activeDrivers = allDrivers.stream()
                .filter(Driver::isEnabled)
                .count();
        dto.setActiveDrivers(activeDrivers);

        // New users/drivers this month (simplified - would need createdAt field in entities)
        // For now, set to 0 as entities don't have registration date
        dto.setNewUsersThisMonth(0);
        dto.setNewDriversThisMonth(0);

        return dto;
    }

    @Override
    public List<com.example.springapp.dto.DailyMetricDto> getRevenueOverTime(int days) {
        java.time.LocalDateTime cutoff = java.time.LocalDateTime.now().minusDays(days);
        List<Ride> rides = rideRepository.findByStatus(RideStatus.COMPLETED);

        // Group by date and sum fare
        java.util.Map<java.time.LocalDate, Double> revenueMap = rides.stream()
                .filter(r -> r.getCompletedAt() != null && r.getCompletedAt().isAfter(cutoff))
                .collect(Collectors.groupingBy(
                        r -> r.getCompletedAt().toLocalDate(),
                        Collectors.summingDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                ));

        return toSortedMetricList(revenueMap);
    }

    @Override
    public List<com.example.springapp.dto.DailyMetricDto> getRidesOverTime(int days) {
        java.time.LocalDateTime cutoff = java.time.LocalDateTime.now().minusDays(days);
        List<Ride> rides = rideRepository.findAll();

        // Group by date and count
        java.util.Map<java.time.LocalDate, Long> ridesMap = rides.stream()
                .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().isAfter(cutoff))
                .collect(Collectors.groupingBy(
                        r -> r.getCreatedAt().toLocalDate(),
                        Collectors.counting()
                ));

        // Convert Long count to Double for DTO compatibility
        java.util.Map<java.time.LocalDate, Double> ridesMapDouble = new java.util.HashMap<>();
        ridesMap.forEach((k, v) -> ridesMapDouble.put(k, v.doubleValue()));

        return toSortedMetricList(ridesMapDouble);
    }

    private List<com.example.springapp.dto.DailyMetricDto> toSortedMetricList(java.util.Map<java.time.LocalDate, Double> map) {
        return map.entrySet().stream()
                .sorted(java.util.Map.Entry.comparingByKey())
                .map(e -> new com.example.springapp.dto.DailyMetricDto(e.getKey().toString(), e.getValue()))
                .collect(Collectors.toList());
    }


    // ================= RIDES =================

    @Override
    public List<RideResponseDto> getAllRides() {
        return rideRepository.findAll()
                .stream()
                .map(this::toRideDto)
                .collect(Collectors.toList());
    }

    // ================= DRIVERS =================

    @Override
    public List<DriverDto> getAllDrivers() {
        return driverRepository.findAll()
                .stream()
                .map(this::toDriverDto)
                .collect(Collectors.toList());
    }

    // ================= USERS =================

    @Override
    public List<UserDto> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toUserDto)
                .collect(Collectors.toList());
    }

    @Override
    public com.example.springapp.dto.AdminUserDetailDto getUserDetails(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        
        List<Ride> rides = findUserRides(user.getEmail(), user.getPhone());
        
        List<RideResponseDto> rideDtos = rides.stream()
                .sorted(NEWEST_FIRST)
                .map(this::toRideDto)
                .collect(Collectors.toList());

        double totalSpent = rides.stream()
                .filter(r -> r.getStatus() == RideStatus.COMPLETED)
                .mapToDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                .sum();

        return new com.example.springapp.dto.AdminUserDetailDto(
                toUserDto(user),
                rideDtos,
                totalSpent,
                rides.size()
        );
    }

    @Override
    public com.example.springapp.dto.AdminDriverDetailDto getDriverDetails(String driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));

        List<Ride> rides = findDriverRides(driver.getEmail(), driver.getPhone());

        List<RideResponseDto> rideDtos = rides.stream()
                .sorted(NEWEST_FIRST)
                .map(this::toRideDto)
                .collect(Collectors.toList());

        double totalEarned = rides.stream()
                .filter(r -> r.getStatus() == RideStatus.COMPLETED)
                .mapToDouble(r -> r.getFare() != null ? r.getFare() : 0.0)
                .sum();

        return new com.example.springapp.dto.AdminDriverDetailDto(
                toDriverDto(driver),
                rideDtos,
                totalEarned,
                rides.size()
        );

    }

    @Override
    public void verifyDriver(String driverId, com.example.springapp.enums.VerificationStatus status) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));
        
        driver.setVerificationStatus(status);
        
        if (status == com.example.springapp.enums.VerificationStatus.APPROVED) {
            driver.setEnabled(true);
            driver.setAvailability(DriverAvailability.AVAILABLE); // Or leave unavailable until they go online
        } else if (status == com.example.springapp.enums.VerificationStatus.REJECTED) {
            driver.setEnabled(false);
            driver.setAvailability(DriverAvailability.UNAVAILABLE);
        }
        
        driverRepository.save(driver);
    }

    // ================= MAPPERS =================

    /**
     * Rides store the account key (email for password accounts, phone for
     * OTP-only accounts) in `userEmail`. Query both keys to also pick up
     * rides created under the other identifier, de-duplicated by ride id.
     */
    private List<Ride> findUserRides(String email, String phone) {
        Map<String, Ride> rides = new LinkedHashMap<>();
        for (String key : distinctAccountKeys(email, phone)) {
            for (Ride ride : rideRepository.findByUserEmail(key)) {
                rides.putIfAbsent(rideKey(ride), ride);
            }
        }
        return new ArrayList<>(rides.values());
    }

    private List<Ride> findDriverRides(String email, String phone) {
        Map<String, Ride> rides = new LinkedHashMap<>();
        for (String key : distinctAccountKeys(email, phone)) {
            for (Ride ride : rideRepository.findByDriverEmail(key)) {
                rides.putIfAbsent(rideKey(ride), ride);
            }
        }
        return new ArrayList<>(rides.values());
    }

    private List<String> distinctAccountKeys(String email, String phone) {
        List<String> keys = new ArrayList<>();
        if (email != null && !email.isBlank()) {
            keys.add(email);
        }
        if (phone != null && !phone.isBlank() && !keys.contains(phone)) {
            keys.add(phone);
        }
        return keys;
    }

    private String rideKey(Ride ride) {
        return ride.getId() != null ? ride.getId() : "obj:" + System.identityHashCode(ride);
    }

    private String accountKey(String email, String phone, String fallback) {
        if (email != null && !email.isBlank()) {
            return email;
        }
        if (phone != null && !phone.isBlank()) {
            return phone;
        }
        return fallback;
    }

        private RideResponseDto toRideDto(Ride ride) {

        RideResponseDto dto = new RideResponseDto();

        dto.setId(ride.getId());

        dto.setUserEmail(ride.getUser() != null
                ? accountKey(ride.getUser().getEmail(), ride.getUser().getPhone(), ride.getUserEmail())
                : ride.getUserEmail());

        dto.setDriverEmail(ride.getDriver() != null
                ? accountKey(ride.getDriver().getEmail(), ride.getDriver().getPhone(), ride.getDriverEmail())
                : ride.getDriverEmail());

        dto.setPickupLat(ride.getPickupLat());
        dto.setPickupLng(ride.getPickupLng());
        dto.setPickupAddress(ride.getPickupAddress());

        dto.setDropLat(ride.getDropLat());
        dto.setDropLng(ride.getDropLng());
        dto.setDropAddress(ride.getDropAddress());

        dto.setDistance(ride.getDistance());
        dto.setFare(ride.getFare());

        dto.setStatus(ride.getStatus());

        // ✅ FIXED TIMESTAMP CONVERSION
        dto.setCreatedAt(
                ride.getCreatedAt() != null
                ? ride.getCreatedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : null
        );

        dto.setStartedAt(
                ride.getStartedAt() != null
                ? ride.getStartedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : null
        );

        dto.setCompletedAt(
                ride.getCompletedAt() != null
                ? ride.getCompletedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : null
        );

        return dto;
        }
    private DriverDto toDriverDto(Driver d) {
        return new DriverDto(
                d.getId(),
                d.getName(),
                d.getEmail(),
                d.getPhone(),
                d.getVehicleNumber(),
                d.getAvailability(),
                d.isEnabled(),
                d.getAverageRating(),
                d.getTotalRatings(),
                d.getProfilePicture(),
                d.getLatitude(),
                d.getLongitude(),
                d.getVerificationStatus(),
                d.getDrivingLicenseUrl(),
                d.getVehicleRcUrl(),
                
                d.getAadharNumber(),
                d.getLicenseNumber(),
                d.getRcNumber(),
                d.getAadharUrl(),
                d.getVehicleType(),
                d.getVehicleModel()
        );
    }

    private UserDto toUserDto(User u) {
        return new UserDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                u.getRole(),
                u.isEnabled(),
                u.getAverageRating(),
                u.getTotalRatings(),
                u.getProfilePicture()
        );
    }
}