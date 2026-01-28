package com.example.springapp.controller;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UserDto;
import com.example.springapp.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin("http://localhost:3000")  // Allows frontend to access backend
public class UserController {

    private final UserService userService;
    private final com.example.springapp.service.CloudinaryService cloudinaryService;

    public UserController(UserService userService, com.example.springapp.service.CloudinaryService cloudinaryService) {
        this.userService = userService;
        this.cloudinaryService = cloudinaryService;
    }

    // Register a new user (POST)
    @PostMapping("/register")
    public UserDto registerUser(@RequestBody CreateUserRequest request) {
        System.out.println(">>> UserController.registerUser HIT <<<");
        return userService.registerUser(request);
    }

    // Get user by ID
    @GetMapping("/{id}")
    public UserDto getUserById(@PathVariable String id) {
        return userService.getUserById(id);
    }

    // Get all users
    public List<UserDto> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/me")
    public UserDto updateMyProfile(
            @RequestBody com.example.springapp.dto.UpdateProfileRequest request,
            org.springframework.security.core.Authentication authentication
    ) {
        return userService.updateUserProfile(authentication.getName(), request);
    }

    @GetMapping("/me")
    public UserDto getMyProfile(org.springframework.security.core.Authentication authentication) {
        return userService.getUserByIdentifier(authentication.getName());
    }

    @PostMapping("/upload-photo")
    public org.springframework.http.ResponseEntity<?> uploadProfilePhoto(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return org.springframework.http.ResponseEntity.badRequest().body("File is empty");
            }

            String fileUrl = cloudinaryService.uploadImage(file);
            return org.springframework.http.ResponseEntity.ok(java.util.Collections.singletonMap("imageUrl", fileUrl));

        } catch (java.io.IOException e) {
            e.printStackTrace();
            return org.springframework.http.ResponseEntity.internalServerError().body("Failed to upload file: " + e.getMessage());
        }
    }
}
