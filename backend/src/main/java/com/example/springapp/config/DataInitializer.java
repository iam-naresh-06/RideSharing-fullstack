package com.example.springapp.config;

import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.example.springapp.service.PricingService pricingService;

    public DataInitializer(UserRepository userRepository, DriverRepository driverRepository, PasswordEncoder passwordEncoder, com.example.springapp.service.PricingService pricingService) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.passwordEncoder = passwordEncoder;
        this.pricingService = pricingService;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Admin Handling
        String adminEmail = "admin@gmail.com";
        User adminUser = userRepository.findByEmail(adminEmail).orElse(null);

        if (adminUser == null) {
            User newAdmin = new User();
            newAdmin.setName("Admin");
            newAdmin.setEmail(adminEmail);
            newAdmin.setPhone("0000000000");
            newAdmin.setPassword(passwordEncoder.encode("admin123"));
            newAdmin.setRole(UserRole.ADMIN);
            newAdmin.setEnabled(true);
            userRepository.save(newAdmin);
            System.out.println("ADMIN user created: " + adminEmail);
        } else {
             if (adminUser.getRole() != UserRole.ADMIN) {
                adminUser.setRole(UserRole.ADMIN);
                userRepository.save(adminUser);
                System.out.println("Existing user " + adminEmail + " promoted to ADMIN.");
            }
        }

        // 2. Seed Users (Customers)
        if (userRepository.count() < 10) { // Only seed if db is nearly empty
            System.out.println("Seeding 25 Users...");
            for (int i = 1; i <= 25; i++) {
                String email = "user" + i + "@test.com";
                if (!userRepository.existsByEmail(email)) {
                    User user = new User();
                    user.setName("User " + i);
                    user.setEmail(email);
                    user.setPhone("99000000" + (i < 10 ? "0" + i : i));
                    user.setPassword(passwordEncoder.encode("password"));
                    user.setRole(UserRole.USER);
                    user.setEnabled(true);
                    userRepository.save(user);
                }
            }
        }

        // 3. Seed Drivers
        if (driverRepository.count() < 10) {
            System.out.println("Seeding 25 Drivers...");
            for (int i = 1; i <= 25; i++) {
                String email = "driver" + i + "@test.com";
                
                // Create User account for Driver
                if (!userRepository.existsByEmail(email)) {
                    User userDriver = new User();
                    userDriver.setName("Driver " + i);
                    userDriver.setEmail(email);
                    userDriver.setPhone("88000000" + (i < 10 ? "0" + i : i));
                    userDriver.setPassword(passwordEncoder.encode("password"));
                    userDriver.setRole(UserRole.DRIVER);
                    userDriver.setEnabled(true);
                    userRepository.save(userDriver);
                }

                // Create Driver profile
                if (!driverRepository.existsByEmail(email)) {
                    Driver driver = new Driver();
                    driver.setName("Driver " + i);
                    driver.setEmail(email);
                    driver.setPhone("88000000" + (i < 10 ? "0" + i : i));
                    driver.setPassword(passwordEncoder.encode("password"));
                    driver.setVehicleNumber("TN-" + (10 + i) + "-AB-" + (1000 + i));
                    driver.setAvailability(com.example.springapp.enums.DriverAvailability.AVAILABLE);
                    driver.setEnabled(true);
                    driverRepository.save(driver);
                }
            }
        }
        
        // 4. Seed Pricing Defaults
        pricingService.initializeDefaults();
    }
}
