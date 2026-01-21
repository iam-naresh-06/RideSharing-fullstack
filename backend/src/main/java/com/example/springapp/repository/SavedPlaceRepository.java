package com.example.springapp.repository;

import com.example.springapp.entity.SavedPlace;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SavedPlaceRepository extends MongoRepository<SavedPlace, String> {
    List<SavedPlace> findByUserId(String userId);
}
