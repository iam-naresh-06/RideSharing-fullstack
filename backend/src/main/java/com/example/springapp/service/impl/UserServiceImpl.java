package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UserDto;
import com.example.springapp.entity.User;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDto registerUser(CreateUserRequest request) {

        if (request.getEmail() != null && !request.getEmail().isEmpty() &&
                userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }

        if (request.getPhone() != null && userRepository.existsByPhone(request.getPhone())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already in use");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(UserRole.USER);
        user.setEnabled(true);
        return mapToDto(userRepository.save(user));
    }

    @Override
    public UserDto getUserById(String userid) {
        return mapToDto(
                userRepository.findById(userid)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "User not found with id " + userid
                                ))
        );
    }

    @Override
    public List<UserDto> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private UserDto mapToDto(User user) {
        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.isEnabled(),
                user.getAverageRating(),
                user.getTotalRatings(),
                user.getProfilePicture()
        );
    }

    @Override
    @Transactional
    public void toggleUserStatus(String userid) {
        if (userid == null) {
            throw new IllegalArgumentException("User id cannot be null");
        }
        User user = userRepository.findById(userid).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setEnabled(!user.isEnabled());
        userRepository.save(user); // Explicit save needed for MongoDB updates sometimes if not fully managed same as JPA dirty checking
    }

    @Override
    @Transactional
    public UserDto updateUserProfile(String identifier, com.example.springapp.dto.UpdateProfileRequest request) {
        User user = getUserByIdentifierOrThrow(identifier);

        String newName = request.getName();
        String newPhone = request.getPhone();
        String newProfilePicture = request.getProfilePicture();
        String newEmail = request.getEmail();

        // Validate uniqueness before mutating anything
        if (newEmail != null && !newEmail.isEmpty() && !newEmail.equals(user.getEmail())
                && userRepository.existsByEmail(newEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }
        if (newPhone != null && !newPhone.isEmpty() && !newPhone.equals(user.getPhone())
                && userRepository.existsByPhone(newPhone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already in use");
        }

        if (newName != null && !newName.isEmpty()) {
            user.setName(newName);
        }
        if (newPhone != null && !newPhone.isEmpty()) {
            user.setPhone(newPhone);
        }
        if (newProfilePicture != null && !newProfilePicture.isEmpty()) {
            user.setProfilePicture(newProfilePicture);
        }
        if (newEmail != null && !newEmail.isEmpty()) {
            user.setEmail(newEmail);
        }

        return mapToDto(userRepository.save(user));
    }

    @Override
    public UserDto getUserByIdentifier(String identifier) {
        return mapToDto(getUserByIdentifierOrThrow(identifier));
    }

    private User getUserByIdentifierOrThrow(String identifier) {
        return userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
