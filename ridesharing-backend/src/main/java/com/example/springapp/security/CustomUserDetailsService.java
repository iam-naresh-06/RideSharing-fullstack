package com.example.springapp.security;

import com.example.springapp.entity.User;
import com.example.springapp.entity.Driver;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.repository.DriverRepository;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public CustomUserDetailsService(
            UserRepository userRepository,
            DriverRepository driverRepository
    ) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found"));

        // 🔒 USER / ADMIN ENABLE CHECK
        if (!user.isEnabled()) {
            throw new DisabledException("User account is disabled by Admin");
        }

        // 🚖 DRIVER ENABLE CHECK (ONLY IF DRIVER)
        if (user.getRole() == UserRole.DRIVER) {
            Driver driver = driverRepository.findByEmail(email)
                    .orElseThrow(() ->
                            new UsernameNotFoundException("Driver profile missing"));

            if (!driver.isEnabled()) {
                throw new DisabledException("Driver account is disabled by Admin");
            }
        }

        List<GrantedAuthority> authorities = List.of(
                new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
        );

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                authorities
        );
    }
}