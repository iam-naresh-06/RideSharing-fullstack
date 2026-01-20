package com.example.springapp.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import com.example.springapp.service.UserService;
import com.example.springapp.dto.UserDto;
import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@CrossOrigin("http://localhost:3000")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserDto> getAllUsers() {
        return userService.getAllUsers();
    }

    @PostMapping("/{id}/toggle")
    public void toggleUser(@PathVariable String id) {
        userService.toggleUserStatus(id);
    }
}