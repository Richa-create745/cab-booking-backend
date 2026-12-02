package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DriverService {

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Driver getDriverById(Long driverId) {
        return driverRepository.findById(driverId)
                .orElseThrow(() -> new RuntimeException("Driver not found with id: " + driverId));
    }

    public Driver getDriverByEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new RuntimeException("Email cannot be empty!");
        }
        return driverRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("Driver not found with email: " + email));
    }

    @Transactional
    public Driver updateDriver(Long driverId, Driver updatedDetails) {
        if (updatedDetails == null) {
            throw new RuntimeException("Update details cannot be empty!");
        }

        Driver driver = getDriverById(driverId);

        if (updatedDetails.getName() != null && !updatedDetails.getName().trim().isEmpty()) {
            driver.setName(updatedDetails.getName().trim());
        }

        if (updatedDetails.getPhnNumber() != null && !updatedDetails.getPhnNumber().trim().isEmpty()) {
            driver.setPhnNumber(updatedDetails.getPhnNumber().trim());
        }

        if (updatedDetails.getVehicleDetails() != null && !updatedDetails.getVehicleDetails().trim().isEmpty()) {
            driver.setVehicleDetails(updatedDetails.getVehicleDetails().trim());
        }

        if (updatedDetails.getPassword() != null && !updatedDetails.getPassword().trim().isEmpty()) {
            driver.setPassword(passwordEncoder.encode(updatedDetails.getPassword()));
        }

        return driverRepository.save(driver);
    }

    @Transactional
    public Driver toggleAvailability(Long driverId) {
        Driver driver = getDriverById(driverId);
        driver.setAvailable(!driver.isAvailable());
        return driverRepository.save(driver);
    }

    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByIsAvailable(true);
    }

    public List<Ride> getDriverRides(Long driverId) {
        Driver driver = getDriverById(driverId);
        return rideRepository.findByDriver(driver);
    }
}