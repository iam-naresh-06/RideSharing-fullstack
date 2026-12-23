package com.example.springapp.controller;

import com.example.springapp.entity.SavedPlace;
import com.example.springapp.service.SavedPlaceService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/saved-places")
public class SavedPlaceController {

    private final SavedPlaceService savedPlaceService;

    public SavedPlaceController(SavedPlaceService savedPlaceService) {
        this.savedPlaceService = savedPlaceService;
    }

    @GetMapping
    public List<SavedPlace> getMyPlaces(Authentication authentication) {
        return savedPlaceService.getMyPlaces(authentication.getName());
    }

    @PostMapping
    public SavedPlace addPlace(@RequestBody SavedPlace place, Authentication authentication) {
        return savedPlaceService.addPlace(authentication.getName(), place);
    }

    @DeleteMapping("/{id}")
    public void deletePlace(@PathVariable String id, Authentication authentication) {
        savedPlaceService.deletePlace(authentication.getName(), id);
    }
}
