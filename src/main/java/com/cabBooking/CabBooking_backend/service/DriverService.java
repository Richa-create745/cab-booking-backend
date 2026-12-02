package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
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
        verifyOwnershipOrAdmin(driver);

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
        verifyOwnershipOrAdmin(driver);
        driver.setAvailable(!driver.isAvailable());
        return driverRepository.save(driver);
    }

    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByIsAvailable(true);
    }

    public List<Ride> getDriverRides(Long driverId) {
        Driver driver = getDriverById(driverId);
        verifyOwnershipOrAdmin(driver);
        return rideRepository.findByDriver(driver);
    }

    // Permanently delete driver account & unlink past rides (preserves rider receipts)
    @Transactional
    public void deleteDriver(Long driverId) {
        Driver driver = getDriverById(driverId);
        verifyOwnershipOrAdmin(driver);

        List<Ride> rides = rideRepository.findByDriver(driver);
        for (Ride ride : rides) {
            if ("ACCEPTED".equalsIgnoreCase(ride.getStatus()) || "ONGOING".equalsIgnoreCase(ride.getStatus())) {
                throw new RuntimeException("Cannot delete driver account while you have an active ride. Complete or cancel it first.");
            }
        }

        rides.forEach(ride -> ride.setDriver(null));
        rideRepository.saveAll(rides);
        rideRepository.flush();
        driverRepository.delete(driver);
    }

    private void verifyOwnershipOrAdmin(Driver targetDriver) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return;
        }
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin && !targetDriver.getEmail().equalsIgnoreCase(auth.getName())) {
            throw new AccessDeniedException("You do not have permission to access this driver's data.");
        }
    }
}