package com.example.springapp.service.impl;

import com.example.springapp.entity.SavedPlace;
import com.example.springapp.entity.User;
import com.example.springapp.repository.SavedPlaceRepository;
import com.example.springapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SavedPlaceServiceImplTest {

    @Mock
    private SavedPlaceRepository savedPlaceRepository;

    @Mock
    private UserRepository userRepository;

    private SavedPlaceServiceImpl savedPlaceService;

    private User owner;
    private SavedPlace place;

    @BeforeEach
    void setUp() {
        savedPlaceService = new SavedPlaceServiceImpl(savedPlaceRepository, userRepository);

        owner = new User();
        owner.setId("user-1");
        owner.setEmail("owner@example.com");

        place = new SavedPlace();
        place.setId("place-1");
        place.setUserId("user-1");
        place.setName("Home");
    }

    @Test
    void ownerCanDeleteSavedPlace() {
        when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(owner));
        when(savedPlaceRepository.findById("place-1")).thenReturn(Optional.of(place));

        assertDoesNotThrow(() -> savedPlaceService.deletePlace("owner@example.com", "place-1"));
        verify(savedPlaceRepository).deleteById("place-1");
    }

    @Test
    void otherUserCannotDeleteSavedPlace() {
        when(userRepository.findByEmail("intruder@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("intruder@example.com")).thenReturn(Optional.empty());

        // Unknown caller is rejected before touching the repository
        assertThrows(ResponseStatusException.class,
                () -> savedPlaceService.deletePlace("intruder@example.com", "place-1"));
        verify(savedPlaceRepository, never()).deleteById(anyString());
    }

    @Test
    void deletingSomeoneElsesPlaceIsForbidden() {
        User other = new User();
        other.setId("user-2");
        other.setEmail("other@example.com");

        when(userRepository.findByEmail("other@example.com")).thenReturn(Optional.of(other));
        when(savedPlaceRepository.findById("place-1")).thenReturn(Optional.of(place));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> savedPlaceService.deletePlace("other@example.com", "place-1")
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(savedPlaceRepository, never()).deleteById(anyString());
    }
}
