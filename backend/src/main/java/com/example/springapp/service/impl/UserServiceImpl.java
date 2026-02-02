package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UserDto;
import com.example.springapp.entity.User;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.UserService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
            throw new RuntimeException("Email already in use");
        }

        if (userRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Phone number already in use");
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
                                new RuntimeException("User not found with id " + userid))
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
            throw new RuntimeException("User id cannot be null");
        }
        User user = userRepository.findById(userid).orElseThrow(() 
            -> new RuntimeException("User not found"));
        user.setEnabled(!user.isEnabled());
        userRepository.save(user); // Explicit save needed for MongoDB updates sometimes if not fully managed same as JPA dirty checking
    }

    @Override
    public UserDto updateUserProfile(String identifier, com.example.springapp.dto.UpdateProfileRequest request) {
        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getName() != null && !request.getName().isEmpty()) {
            user.setName(request.getName());
        }
        if (request.getPhone() != null && !request.getPhone().isEmpty()) {
            user.setPhone(request.getPhone());
        }
        if (request.getProfilePicture() != null && !request.getProfilePicture().isEmpty()) {
            user.setProfilePicture(request.getProfilePicture());
        }
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
             // Check if email is being changed and if it is already in use
             if (!request.getEmail().equals(user.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
                 throw new RuntimeException("Email already in use");
             }
             user.setEmail(request.getEmail());
        }

        return mapToDto(userRepository.save(user));
    }

    @Override
    public UserDto getUserByIdentifier(String identifier) {
        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToDto(user);
    }
}
