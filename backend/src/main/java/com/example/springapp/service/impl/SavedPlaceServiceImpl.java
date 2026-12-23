package com.example.springapp.service.impl;

import com.example.springapp.entity.SavedPlace;
import com.example.springapp.entity.User;
import com.example.springapp.repository.SavedPlaceRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.SavedPlaceService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SavedPlaceServiceImpl implements SavedPlaceService {

    private final SavedPlaceRepository savedPlaceRepository;
    private final UserRepository userRepository;

    public SavedPlaceServiceImpl(SavedPlaceRepository savedPlaceRepository, UserRepository userRepository) {
        this.savedPlaceRepository = savedPlaceRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<SavedPlace> getMyPlaces(String identifier) {
        Optional<User> user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier));
        
        if (user.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        return savedPlaceRepository.findByUserId(user.get().getId());
    }

    @Override
    public SavedPlace addPlace(String identifier, SavedPlace place) {
        Optional<User> user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier));
        
        if (user.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        // Force set userId from authenticated user
        place.setUserId(user.get().getId());
        return savedPlaceRepository.save(place);
    }

    @Override
    public void deletePlace(String identifier, String id) {
        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "User not found"));

        SavedPlace place = savedPlaceRepository.findById(id)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "Saved place not found"));

        if (place.getUserId() == null || !place.getUserId().equals(user.getId())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN,
                    "You can only delete your own saved places");
        }
        savedPlaceRepository.deleteById(id);
    }
}
