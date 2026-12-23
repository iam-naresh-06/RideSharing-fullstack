package com.example.springapp.service;

import com.example.springapp.entity.SavedPlace;
import java.util.List;

public interface SavedPlaceService {
    List<SavedPlace> getMyPlaces(String email);
    SavedPlace addPlace(String email, SavedPlace place);
    void deletePlace(String identifier, String id);
}
