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
        // reuse getUserById assuming we can find by email or use service to find by email
        // UserService doesn't have getUserByEmail exposed directly returning DTO, but we can implement it or find user and map.
        // Actually UserService has getUserByEmail in impl ? No.
        // Let's check UserService interface again.
        // It has getUserById.
        // I should stick to adding getUserByEmail to Service or just implementing logic here?
        // Better: add getUserByEmail to Service.
        // But for now, to save time/changes, I can just use repository ? No controller shouldn't use repository.
        // I will add getUserByEmail to UserService.
        return userService.getUserByEmail(authentication.getName());
    }
}
