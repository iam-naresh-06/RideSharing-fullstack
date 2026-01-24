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

    public UserController(UserService userService) {
        this.userService = userService;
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
}
