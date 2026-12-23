package com.example.springapp.service.impl;

import com.example.springapp.dto.RatingRequestDto;
import com.example.springapp.dto.RatingResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Rating;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.RaterType;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RatingRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.RatingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RatingServiceImpl implements RatingService {

    private final RatingRepository ratingRepository;
    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public RatingServiceImpl(RatingRepository ratingRepository,
                             RideRepository rideRepository,
                             UserRepository userRepository,
                             DriverRepository driverRepository) {
        this.ratingRepository = ratingRepository;
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    @Override
    @Transactional
    public RatingResponseDto submitUserRating(String rideId, RatingRequestDto request, String userEmail) {
        // Validate ride exists and is completed
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new RuntimeException("Can only rate completed rides");
        }

        // Validate user is the ride's user
        User user = userRepository.findByEmail(userEmail)
                .or(() -> userRepository.findByPhone(userEmail))
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!ride.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You can only rate your own rides");
        }

        // Check if already rated
        if (ratingRepository.findByRideIdAndRaterType(rideId, RaterType.USER).isPresent()) {
            throw new RuntimeException("You have already rated this ride");
        }

        // Validate rating value
        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Create rating
        Rating rating = new Rating();
        rating.setRideId(rideId);
        rating.setRaterId(user.getId());
        rating.setRaterType(RaterType.USER);
        rating.setRateeId(ride.getDriver().getId());
        rating.setRateeType(RaterType.DRIVER);
        rating.setRating(request.getRating());
        rating.setReview(request.getReview());

        Rating savedRating = ratingRepository.save(rating);

        // Update driver's average rating
        updateDriverRating(ride.getDriver().getId(), request.getRating());

        return mapToDto(savedRating, user.getName());
    }

    @Override
    @Transactional
    public RatingResponseDto submitDriverRating(String rideId, RatingRequestDto request, String driverEmail) {
        // Validate ride exists and is completed
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new RuntimeException("Can only rate completed rides");
        }

        // Validate driver is the ride's driver
        Driver driver = driverRepository.findByEmail(driverEmail)
                .or(() -> driverRepository.findByPhone(driverEmail))
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (!ride.getDriver().getId().equals(driver.getId())) {
            throw new RuntimeException("You can only rate your own rides");
        }

        // Check if already rated
        if (ratingRepository.findByRideIdAndRaterType(rideId, RaterType.DRIVER).isPresent()) {
            throw new RuntimeException("You have already rated this ride");
        }

        // Validate rating value
        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Create rating
        Rating rating = new Rating();
        rating.setRideId(rideId);
        rating.setRaterId(driver.getId());
        rating.setRaterType(RaterType.DRIVER);
        rating.setRateeId(ride.getUser().getId());
        rating.setRateeType(RaterType.USER);
        rating.setRating(request.getRating());
        rating.setReview(request.getReview());

        Rating savedRating = ratingRepository.save(rating);

        // Update user's average rating
        updateUserRating(ride.getUser().getId(), request.getRating());

        return mapToDto(savedRating, driver.getName());
    }

    @Override
    public List<RatingResponseDto> getRatingsForUser(String userId) {
        List<Rating> ratings = ratingRepository.findByRateeIdOrderByCreatedAtDesc(userId);
        return ratings.stream()
                .map(rating -> {
                    String raterName = getRaterName(rating.getRaterId(), rating.getRaterType());
                    return mapToDto(rating, raterName);
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<RatingResponseDto> getRatingsForDriver(String driverId) {
        List<Rating> ratings = ratingRepository.findByRateeIdOrderByCreatedAtDesc(driverId);
        return ratings.stream()
                .map(rating -> {
                    String raterName = getRaterName(rating.getRaterId(), rating.getRaterType());
                    return mapToDto(rating, raterName);
                })
                .collect(Collectors.toList());
    }

    @Override
    public boolean hasUserRatedRide(String rideId, String userEmail) {
        return ratingRepository.findByRideIdAndRaterType(rideId, RaterType.USER).isPresent();
    }

    @Override
    public boolean hasDriverRatedRide(String rideId, String driverEmail) {
        return ratingRepository.findByRideIdAndRaterType(rideId, RaterType.DRIVER).isPresent();
    }

    // Helper methods
    private void updateDriverRating(String driverId, Integer newRating) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        Double currentTotal = driver.getTotalRatingScore();
        Integer currentCount = driver.getTotalRatings();

        driver.setTotalRatingScore(currentTotal + newRating);
        driver.setTotalRatings(currentCount + 1);
        driver.setAverageRating((currentTotal + newRating) / (currentCount + 1));

        driverRepository.save(driver);
    }

    private void updateUserRating(String userId, Integer newRating) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Double currentTotal = user.getTotalRatingScore();
        Integer currentCount = user.getTotalRatings();

        user.setTotalRatingScore(currentTotal + newRating);
        user.setTotalRatings(currentCount + 1);
        user.setAverageRating((currentTotal + newRating) / (currentCount + 1));

        userRepository.save(user);
    }

    private String getRaterName(String raterId, RaterType raterType) {
        if (raterType == RaterType.USER) {
            return userRepository.findById(raterId)
                    .map(User::getName)
                    .orElse("Unknown User");
        } else {
            return driverRepository.findById(raterId)
                    .map(Driver::getName)
                    .orElse("Unknown Driver");
        }
    }

    private RatingResponseDto mapToDto(Rating rating, String raterName) {
        return new RatingResponseDto(
                rating.getId(),
                rating.getRideId(),
                raterName,
                rating.getRaterType(),
                rating.getRating(),
                rating.getReview(),
                rating.getCreatedAt()
        );
    }
}
