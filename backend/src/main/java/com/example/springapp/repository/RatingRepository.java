package com.example.springapp.repository;

import com.example.springapp.entity.Rating;
import com.example.springapp.enums.RaterType;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends MongoRepository<Rating, String> {

    Optional<Rating> findByRideIdAndRaterType(String rideId, RaterType raterType);

    List<Rating> findByRateeIdOrderByCreatedAtDesc(String rateeId);

    List<Rating> findByRideId(String rideId);
}
