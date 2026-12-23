package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UpdateProfileRequest;
import com.example.springapp.dto.UserDto;
import com.example.springapp.entity.User;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    private UserServiceImpl userService;
    private User existingUser;

    @BeforeEach
    void setUp() {
        userService = new UserServiceImpl(userRepository, passwordEncoder);

        existingUser = new User();
        existingUser.setId("user-1");
        existingUser.setName("Rider");
        existingUser.setEmail("rider@example.com");
        existingUser.setPhone("9876543210");
        existingUser.setRole(UserRole.USER);
        existingUser.setEnabled(true);
    }

    @Test
    void registerUserEncodesPasswordAndCreatesEnabledUser() {
        CreateUserRequest request = new CreateUserRequest(
                "New Rider", "new@example.com", "secret123", "9111111111"
        );
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId("user-new");
            return saved;
        });

        UserDto dto = userService.registerUser(request);

        assertEquals("user-new", dto.getId());
        assertEquals("new@example.com", dto.getEmail());
        assertEquals(UserRole.USER, dto.getRole());
        assertTrue(dto.isEnabled());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertEquals("hashed", captor.getValue().getPassword());
    }

    @Test
    void registerUserRejectsDuplicateEmail() {
        CreateUserRequest request = new CreateUserRequest(
                "New Rider", "rider@example.com", "secret123", "9111111111"
        );
        when(userRepository.existsByEmail("rider@example.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.registerUser(request)
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Email already in use", ex.getReason());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerUserRejectsDuplicatePhone() {
        CreateUserRequest request = new CreateUserRequest(
                "New Rider", "new@example.com", "secret123", "9876543210"
        );
        when(userRepository.existsByPhone("9876543210")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.registerUser(request)
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Phone number already in use", ex.getReason());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void getUserByIdReturnsNotFoundWhenMissing() {
        when(userRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.getUserById("missing")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void getUserByIdentifierSupportsPhoneLookup() {
        when(userRepository.findByEmail("9876543210")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("9876543210")).thenReturn(Optional.of(existingUser));

        UserDto dto = userService.getUserByIdentifier("9876543210");

        assertEquals("user-1", dto.getId());
        assertEquals("9876543210", dto.getPhone());
    }

    @Test
    void getUserByIdentifierReturnsNotFoundWhenMissing() {
        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("ghost@example.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.getUserByIdentifier("ghost@example.com")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void toggleUserStatusFlipsEnabled() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(existingUser));

        userService.toggleUserStatus("user-1");

        assertFalse(existingUser.isEnabled());
        verify(userRepository).save(existingUser);
    }

    @Test
    void toggleUserStatusValidatesIdAndExistence() {
        IllegalArgumentException nullEx = assertThrows(
                IllegalArgumentException.class,
                () -> userService.toggleUserStatus(null)
        );
        assertEquals("User id cannot be null", nullEx.getMessage());

        when(userRepository.findById("missing")).thenReturn(Optional.empty());
        ResponseStatusException notFound = assertThrows(
                ResponseStatusException.class,
                () -> userService.toggleUserStatus("missing")
        );
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatusCode());
    }

    @Test
    void updateUserProfileUpdatesFieldsAndSaves() {
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserDto dto = userService.updateUserProfile(
                "rider@example.com",
                new UpdateProfileRequest("Renamed Rider", "9000000001", "renamed@example.com", "pic.png", null)
        );

        assertEquals("Renamed Rider", dto.getName());
        assertEquals("9000000001", dto.getPhone());
        assertEquals("renamed@example.com", dto.getEmail());
        assertEquals("pic.png", dto.getProfilePicture());
        verify(userRepository).save(existingUser);
    }

    @Test
    void updateUserProfileRejectsDuplicateEmailWithoutSaving() {
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(existingUser));
        when(userRepository.existsByEmail("taken@example.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.updateUserProfile(
                        "rider@example.com",
                        new UpdateProfileRequest("Renamed", null, "taken@example.com", null, null)
                )
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Email already in use", ex.getReason());
        assertEquals("rider@example.com", existingUser.getEmail());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateUserProfileRejectsDuplicatePhoneWithoutSaving() {
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(existingUser));
        when(userRepository.existsByPhone("9111111111")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.updateUserProfile(
                        "rider@example.com",
                        new UpdateProfileRequest("Renamed", "9111111111", null, null, null)
                )
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Phone number already in use", ex.getReason());
        assertEquals("9876543210", existingUser.getPhone());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateUserProfileReturnsNotFoundForUnknownUser() {
        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("ghost@example.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> userService.updateUserProfile(
                        "ghost@example.com",
                        new UpdateProfileRequest("Ghost", null, null, null, null)
                )
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }
}
