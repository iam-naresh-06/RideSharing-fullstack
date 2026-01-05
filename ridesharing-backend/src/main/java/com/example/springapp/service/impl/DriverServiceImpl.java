package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.service.DriverService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriverServiceImpl implements DriverService {

    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;

    public DriverServiceImpl(DriverRepository driverRepository,
                             PasswordEncoder passwordEncoder) {
        this.driverRepository = driverRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public DriverDto registerDriver(CreateDriverRequest request) {

        if (driverRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already in use");
        }

        if (driverRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Phone number already in use");
        }

        Driver driver = new Driver();
        driver.setName(request.getName());
        driver.setEmail(request.getEmail());
        driver.setPassword(passwordEncoder.encode(request.getPassword()));
        driver.setPhone(request.getPhone());
        driver.setVehicleNumber(request.getVehicleNumber());
        driver.setAvailability(DriverAvailability.UNAVAILABLE);

        return mapToDto(driverRepository.save(driver));
    }

    @Override
    public DriverDto getDriverById(Long id) {
        return mapToDto(
                driverRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Driver not found with id " + id))
        );
    }

    @Override
    public List<DriverDto> getAllDrivers() {
        return driverRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<DriverDto> getDriversByAvailability(DriverAvailability availability) {
        return driverRepository.findByAvailability(availability)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public DriverDto updateAvailability(Long driverId, DriverAvailability availability) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() ->
                        new RuntimeException("Driver not found with id " + driverId));

        driver.setAvailability(availability);
        return mapToDto(driverRepository.save(driver));
    }

    private DriverDto mapToDto(Driver driver) {
        return new DriverDto(
                driver.getId(),
                driver.getName(),
                driver.getEmail(),
                driver.getPhone(),
                driver.getVehicleNumber(),
                driver.getAvailability()
        );
    }
}
