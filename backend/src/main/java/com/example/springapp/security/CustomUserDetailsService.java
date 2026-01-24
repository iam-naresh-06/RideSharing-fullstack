package com.example.springapp.security;

import com.example.springapp.entity.User;
import com.example.springapp.entity.Driver;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.repository.DriverRepository;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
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
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        // ✅ TRY EMAIL FIRST, THEN PHONE
        User user = userRepository.findByEmail(username)
                .or(() -> userRepository.findByPhone(username))
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found with identifier: " + username));

        // 🔒 USER ENABLE CHECK
        if (!user.isEnabled()) {
            throw new DisabledException("User account disabled by admin");
        }

        // 🚖 DRIVER-SPECIFIC CHECK ONLY IF ROLE = DRIVER
        if (user.getRole() == UserRole.DRIVER) {
            Driver driver = driverRepository.findByEmail(username)
                    .or(() -> driverRepository.findByPhone(username))
                    .orElseThrow(() ->
                            new UsernameNotFoundException("Driver profile not found"));

            if (!driver.isEnabled()) {
                throw new DisabledException("Driver account disabled by admin");
            }
        }

        // ✅ ROLE AUTHORITY
        List<GrantedAuthority> authorities = List.of(
                new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
        );

        return new org.springframework.security.core.userdetails.User(
                username,
                user.getPassword(),
                authorities
        );
    }
}