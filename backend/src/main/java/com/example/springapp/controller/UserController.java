package com.example.springapp.controller;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UpdateProfileRequest;
import com.example.springapp.dto.UserDto;
import com.example.springapp.security.SecurityUtils;
import com.example.springapp.service.CloudinaryService;
import com.example.springapp.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final CloudinaryService cloudinaryService;

    public UserController(UserService userService, CloudinaryService cloudinaryService) {
        this.userService = userService;
        this.cloudinaryService = cloudinaryService;
    }

    // Register a new user (POST)
    @PostMapping("/register")
    public UserDto registerUser(@Valid @RequestBody CreateUserRequest request) {
        return userService.registerUser(request);
    }

    // Get user by ID — only the owner or an admin may read it
    @GetMapping("/{id}")
    public UserDto getUserById(@PathVariable String id, Authentication authentication) {
        if (!SecurityUtils.isAdmin(authentication)) {
            UserDto currentUser = userService.getUserByIdentifier(authentication.getName());
            if (!currentUser.getId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own profile");
            }
        }
        return userService.getUserById(id);
    }

    // Get all users
    public List<UserDto> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/me")
    public UserDto updateMyProfile(
            @RequestBody UpdateProfileRequest request,
            Authentication authentication
    ) {
        return userService.updateUserProfile(authentication.getName(), request);
    }

    @GetMapping("/me")
    public UserDto getMyProfile(Authentication authentication) {
        return userService.getUserByIdentifier(authentication.getName());
    }

    @PostMapping("/upload-photo")
    public Map<String, String> uploadProfilePhoto(@RequestParam("file") MultipartFile file) throws IOException {
        String fileUrl = cloudinaryService.uploadImage(file);
        return Collections.singletonMap("imageUrl", fileUrl);
    }
}
