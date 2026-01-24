package com.example.springapp.service;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UserDto;
import com.example.springapp.dto.UpdateProfileRequest;


import java.util.List;

public interface UserService {

    UserDto registerUser(CreateUserRequest request);

    UserDto getUserById(String userid);

    List<UserDto> getAllUsers();
    
    void toggleUserStatus(String userid);

    UserDto updateUserProfile(String identifier, UpdateProfileRequest request);

    UserDto getUserByIdentifier(String identifier);
}
