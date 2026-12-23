package com.example.springapp.service.impl;

import com.example.springapp.entity.SavedPlace;
import com.example.springapp.entity.User;
import com.example.springapp.repository.SavedPlaceRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.SavedPlaceService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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
        User user = findUserOrThrow(identifier);
        return savedPlaceRepository.findByUserId(user.getId());
    }

    @Override
    public SavedPlace addPlace(String identifier, SavedPlace place) {
        if (place == null) {
            throw new IllegalArgumentException("Saved place is required");
        }
        User user = findUserOrThrow(identifier);
        // Never let the client choose the document id: that could overwrite
        // another user's saved place or mutate an existing one.
        place.setId(null);
        // Force set userId from authenticated user
        place.setUserId(user.getId());
        return savedPlaceRepository.save(place);
    }

    @Override
    public void deletePlace(String identifier, String id) {
        User user = findUserOrThrow(identifier);

        SavedPlace place = savedPlaceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Saved place not found"));

        if (place.getUserId() == null || !place.getUserId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only delete your own saved places");
        }
        savedPlaceRepository.deleteById(id);
    }

    private User findUserOrThrow(String identifier) {
        Optional<User> user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier));
        return user.orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"));
    }
}
