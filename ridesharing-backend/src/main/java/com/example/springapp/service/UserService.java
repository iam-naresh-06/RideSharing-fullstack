package com.example.springapp.service;

import com.example.springapp.dto.CreateUserRequest;
import com.example.springapp.dto.UserDto;


import java.util.List;

public interface UserService {

    UserDto registerUser(CreateUserRequest request);

    UserDto getUserById(Long userid);

    List<UserDto> getAllUsers();
    
    void toggleUserStatus(Long userid);
    
}
