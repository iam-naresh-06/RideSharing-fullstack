package com.example.springapp.service.impl;

import com.example.springapp.entity.SavedPlace;
import com.example.springapp.entity.User;
import com.example.springapp.repository.SavedPlaceRepository;
import com.example.springapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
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

    @Test
    void addPlaceIgnoresClientSuppliedIdAndOwner() {
        when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(owner));
        when(savedPlaceRepository.save(any(SavedPlace.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        SavedPlace incoming = new SavedPlace("victim-user", "Home", "12 Main St", 12.97, 77.59);
        incoming.setId("victim-place-id");

        SavedPlace saved = savedPlaceService.addPlace("owner@example.com", incoming);

        assertNull(saved.getId());
        assertEquals("user-1", saved.getUserId());
        assertEquals("Home", saved.getName());

        ArgumentCaptor<SavedPlace> captor = ArgumentCaptor.forClass(SavedPlace.class);
        verify(savedPlaceRepository).save(captor.capture());
        assertNull(captor.getValue().getId());
        assertEquals("user-1", captor.getValue().getUserId());
    }

    @Test
    void addPlaceSupportsPhoneOnlyAccount() {
        User phoneUser = new User();
        phoneUser.setId("user-phone");
        phoneUser.setPhone("9000000001");

        when(userRepository.findByEmail("9000000001")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("9000000001")).thenReturn(Optional.of(phoneUser));
        when(savedPlaceRepository.save(any(SavedPlace.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        SavedPlace saved = savedPlaceService.addPlace(
                "9000000001",
                new SavedPlace("someone-else", "Work", "34 Second St", 12.99, 77.61)
        );

        assertEquals("user-phone", saved.getUserId());
    }

    @Test
    void addPlaceRejectsUnknownUserAndNullPayload() {
        IllegalArgumentException nullPayload = assertThrows(
                IllegalArgumentException.class,
                () -> savedPlaceService.addPlace("owner@example.com", null)
        );
        assertEquals("Saved place is required", nullPayload.getMessage());
        verifyNoInteractions(savedPlaceRepository, userRepository);

        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("ghost@example.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> savedPlaceService.addPlace("ghost@example.com", place)
        );
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        verify(savedPlaceRepository, never()).save(any(SavedPlace.class));
    }

    @Test
    void getMyPlacesReturnsNotFoundForUnknownUser() {
        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("ghost@example.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> savedPlaceService.getMyPlaces("ghost@example.com")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        verifyNoInteractions(savedPlaceRepository);
    }

    @Test
    void getMyPlacesReturnsOwnerPlaces() {
        when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(owner));
        when(savedPlaceRepository.findByUserId("user-1")).thenReturn(java.util.List.of(place));

        java.util.List<SavedPlace> places = savedPlaceService.getMyPlaces("owner@example.com");

        assertEquals(1, places.size());
        assertEquals("place-1", places.get(0).getId());
    }
}
