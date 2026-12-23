package com.example.springapp.config;

import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
@ConditionalOnProperty(name = "app.seed-data", havingValue = "true")
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.example.springapp.service.PricingService pricingService;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    public DataInitializer(UserRepository userRepository, DriverRepository driverRepository, PasswordEncoder passwordEncoder, com.example.springapp.service.PricingService pricingService) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.passwordEncoder = passwordEncoder;
        this.pricingService = pricingService;
    }

    @Override
    public void run(String... args) throws Exception {
        if (adminPassword == null || adminPassword.isBlank()) {
            throw new IllegalStateException(
                    "APP_SEED_DATA is enabled but ADMIN_PASSWORD is not set. " +
                    "Set ADMIN_PASSWORD (and optionally ADMIN_EMAIL) or disable seeding."
            );
        }

        // 1. Admin Handling
        User adminUser = userRepository.findByEmail(adminEmail).orElse(null);

        if (adminUser == null) {
            User newAdmin = new User();
            newAdmin.setName("Admin");
            newAdmin.setEmail(adminEmail);
            newAdmin.setPhone("0000000000");
            newAdmin.setPassword(passwordEncoder.encode(adminPassword));
            newAdmin.setRole(UserRole.ADMIN);
            newAdmin.setEnabled(true);
            userRepository.save(newAdmin);
            log.info("ADMIN user created: {}", adminEmail);
        } else {
             if (adminUser.getRole() != UserRole.ADMIN) {
                adminUser.setRole(UserRole.ADMIN);
                userRepository.save(adminUser);
                log.info("Existing user {} promoted to ADMIN.", adminEmail);
            }
        }

        // 2. Seed Users (Customers)
        if (userRepository.count() < 10) { // Only seed if db is nearly empty
            log.info("Seeding 25 Users...");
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
        long driverCount = driverRepository.count();
        if (driverCount == 0) {
            log.info("Seeding 15 new Drivers...");
            // driverRepository.deleteAll(); // PRESERVE DATA

            String[] vehicleTypes = {"Car", "Bike", "Auto"};
            String[] carModels = {"Swift Dzire", "Toyota Etios", "Hyundai Aura", "Honda City"};
            String[] bikeModels = {"Honda Activa", "Pulsar 150", "Royal Enfield", "Splendor"};
            String[] autoModels = {"Bajaj RE", "TVS King"};

            for (int i = 1; i <= 15; i++) {
                String email = "driver" + i + "@test.com";

                // Ensure User account exists
                User userDriver = userRepository.findByEmail(email).orElse(null);
                if (userDriver == null) {
                    userDriver = new User();
                    userDriver.setName("Driver " + i);
                    userDriver.setEmail(email);
                    userDriver.setPhone("88000000" + (i < 10 ? "0" + i : i));
                    userDriver.setPassword(passwordEncoder.encode("password"));
                    userDriver.setRole(UserRole.DRIVER);
                    userDriver.setEnabled(true);
                    userRepository.save(userDriver);
                }

                // Create Driver profile
                Driver driver = new Driver();
                driver.setName("Driver " + i);
                driver.setEmail(email);
                driver.setPhone(userDriver.getPhone());
                driver.setPassword(userDriver.getPassword());
                
                // Random Vehicle Details
                String type = vehicleTypes[(i - 1) % 3];
                String model = "";
                if (type.equals("Car")) model = carModels[(i - 1) % carModels.length];
                else if (type.equals("Bike")) model = bikeModels[(i - 1) % bikeModels.length];
                else model = autoModels[(i - 1) % autoModels.length];

                driver.setVehicleType(type);
                driver.setVehicleModel(model);
                driver.setVehicleNumber("TN-" + (10 + i) + "-AB-" + (1000 + i));
                
                // Valid Document Numbers
                driver.setAadharNumber("1234567890" + (i < 10 ? "0" + i : i)); 
                driver.setLicenseNumber("TN01 202000123" + (i < 10 ? "0" + i : i));
                driver.setRcNumber("TN01AB12345" + (i < 10 ? "0" + i : i)); 

                // Documents
                try {
                    java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads");
                    if (!java.nio.file.Files.exists(uploadDir)) {
                        java.nio.file.Files.createDirectories(uploadDir);
                    }
                    java.nio.file.Path dummyFile = uploadDir.resolve("dummy_doc.txt");
                    if (!java.nio.file.Files.exists(dummyFile)) {
                        java.nio.file.Files.write(dummyFile, "This is a dummy document for testing.".getBytes());
                    }
                    driver.setDrivingLicenseUrl("dummy_doc.txt");
                    driver.setVehicleRcUrl("dummy_doc.txt");
                    driver.setAadharUrl("dummy_doc.txt");
                } catch (Exception e) {
                    log.warn("Failed to create dummy doc: {}", e.getMessage());
                }

                driver.setVerificationStatus(com.example.springapp.enums.VerificationStatus.APPROVED);
                driver.setAvailability(com.example.springapp.enums.DriverAvailability.AVAILABLE);
                driver.setEnabled(true);

                driverRepository.save(driver);
            }
            log.info("Seeded 15 Drivers.");
        }

        // MIGRATION: Fix missing vehicle types for existing data
        log.info("Running Migration Check...");
        java.util.List<Driver> allDrivers = driverRepository.findAll();
        String[] vTypes = {"Car", "Bike", "Auto"};
        for (Driver d : allDrivers) {
            boolean updated = false;
            if (d.getVehicleType() == null || d.getVehicleType().isEmpty()) {
                String type = vTypes[(d.getId().hashCode() & 0x7FFFFFFF) % 3];
                d.setVehicleType(type);
                d.setVehicleModel(type.equals("Car") ? "Sedan" : type.equals("Bike") ? "Standard" : "Auto");
                updated = true;
            }
            if (d.getVehicleNumber() == null || d.getVehicleNumber().equals("Pending")) {
                 d.setVehicleNumber("TN-" + (10 + (d.getId().hashCode() % 90)) + "-XY-" + (1000 + (d.getId().hashCode() % 9000)));
                 updated = true;
            }
            if (d.getVerificationStatus() == null) {
                d.setVerificationStatus(com.example.springapp.enums.VerificationStatus.APPROVED);
                updated = true;
            }
            
            if (updated) {
                driverRepository.save(d);
            }
        }
        
        // 4. Seed Pricing Defaults
        pricingService.initializeDefaults();
    }
}
