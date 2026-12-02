package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.entity.User;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.RideRepository;
import com.cabBooking.CabBooking_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RideService {

    private static final SecureRandom RANDOM = new SecureRandom();

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private FareService fareService;


    // 1. Rider requests a new ride (calculates real distance & dynamic fare on server)
    @Transactional
    public Ride requestRide(Long riderId, String pickupLocation, String dropLocation, String vehicleType,
                            Double pickupLat, Double pickupLng, Double dropLat, Double dropLng) {
        if (pickupLocation == null || pickupLocation.trim().isEmpty()) {
            throw new RuntimeException("Pickup location cannot be empty!");
        }
        if (dropLocation == null || dropLocation.trim().isEmpty()) {
            throw new RuntimeException("Drop-off location cannot be empty!");
        }

        User rider = resolveAuthenticatedRider(riderId);
        double distanceKm = fareService.calculateDistanceKm(pickupLat, pickupLng, dropLat, dropLng);
        int estimatedMinutes = fareService.estimateDurationMinutes(distanceKm);
        double calculatedFare = fareService.calculate(vehicleType, pickupLat, pickupLng, dropLat, dropLng);

        Ride ride = new Ride();
        ride.setRider(rider);
        ride.setPickupLocation(pickupLocation.trim());
        ride.setDropOffLocation(dropLocation.trim());
        ride.setPickupLat(pickupLat);
        ride.setPickupLng(pickupLng);
        ride.setDropLat(dropLat);
        ride.setDropLng(dropLng);
        ride.setDistanceKm(distanceKm);
        ride.setEstimatedMinutes(estimatedMinutes);
        ride.setVehicleType(vehicleType.trim().toUpperCase());
        ride.setFare(calculatedFare);
        ride.setStatus("REQUESTED");
        ride.setCreatedAt(LocalDateTime.now());

        return rideRepository.save(ride);
    }

    // 2. Driver accepts an available ride
    @Transactional
    public Ride acceptRide(Long rideId, Long driverId) {
        if (rideId == null) {
            throw new RuntimeException("rideId is required to accept a ride!");
        }

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));

        if (!"REQUESTED".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Ride is not available for acceptance. Current status: " + ride.getStatus());
        }

        Driver driver = resolveAuthenticatedDriver(driverId);

        if (!driver.isAvailable()) {
            throw new RuntimeException("Driver is currently unavailable or busy on another ride!");
        }

        ride.setDriver(driver);
        ride.setStatus("ACCEPTED");
        ride.setOtp(String.format("%04d", 1000 + RANDOM.nextInt(9000)));

        driver.setAvailable(false);
        driverRepository.save(driver);

        return rideRepository.save(ride);
    }

    // 3. Start the ride (verifies 4-digit OTP)
    @Transactional
    public Ride startRide(Long rideId, String otp) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));

        if (!"ACCEPTED".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Ride must be in ACCEPTED status to start. Current status: " + ride.getStatus());
        }

        verifyAssignedDriverOrAdmin(ride);

        if (ride.getOtp() != null) {
            if (otp == null || otp.trim().isEmpty()) {
                throw new RuntimeException("Ride OTP is required to start the trip.");
            }
            if (!ride.getOtp().equals(otp.trim())) {
                throw new RuntimeException("Invalid ride OTP!");
            }
        }

        ride.setStatus("ONGOING");
        return rideRepository.save(ride);
    }

    // 4. Complete the ride
    @Transactional
    public Ride completeRide(Long rideId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));

        if (!"ONGOING".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Only ONGOING rides can be completed. Current status: " + ride.getStatus());
        }

        verifyAssignedDriverOrAdmin(ride);

        ride.setStatus("COMPLETED");

        Driver driver = ride.getDriver();
        if (driver != null) {
            driver.setAvailable(true);
            driverRepository.save(driver);
        }

        return rideRepository.save(ride);
    }

    // 5. Cancel the ride (blocked once ONGOING or COMPLETED)
    @Transactional
    public Ride cancelRide(Long rideId, String reason) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));

        if ("ONGOING".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Cannot cancel an ongoing ride!");
        }
        if ("COMPLETED".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Cannot cancel a completed ride!");
        }
        if ("CANCELLED".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Ride is already cancelled!");
        }

        verifyRiderOrDriverOrAdmin(ride);

        ride.setStatus("CANCELLED");
        if (reason != null && !reason.trim().isEmpty()) {
            ride.setCancelReason(reason.trim());
        }

        Driver driver = ride.getDriver();
        if (driver != null) {
            driver.setAvailable(true);
            driverRepository.save(driver);
        }

        return rideRepository.save(ride);
    }

    public Ride getRideById(Long rideId) {
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));
    }

    public List<Ride> getAvailableRides() {
        return rideRepository.findByStatus("REQUESTED");
    }

    public List<Ride> getRidesByStatus(String status) {
        return rideRepository.findByStatus(status.toUpperCase());
    }

    public List<Ride> getAllRides() {
        return rideRepository.findAll();
    }

    private User resolveAuthenticatedRider(Long riderId) {
        Authentication auth = getActiveAuth();
        if (auth != null) {
            boolean isAdmin = hasRole(auth, "ROLE_ADMIN");
            if (!isAdmin) {
                User authUser = userRepository.findByEmail(auth.getName().toLowerCase())
                        .orElseThrow(() -> new AccessDeniedException("Only riders can request rides."));
                if (riderId != null && !authUser.getId().equals(riderId)) {
                    throw new AccessDeniedException("You cannot book a ride for another user.");
                }
                return authUser;
            }
        }
        if (riderId == null) {
            throw new RuntimeException("Rider ID is required to request a ride!");
        }
        return userRepository.findById(riderId)
                .orElseThrow(() -> new RuntimeException("Rider not found with id: " + riderId));
    }

    private Driver resolveAuthenticatedDriver(Long driverId) {
        Authentication auth = getActiveAuth();
        if (auth != null) {
            boolean isAdmin = hasRole(auth, "ROLE_ADMIN");
            if (!isAdmin) {
                Driver authDriver = driverRepository.findByEmail(auth.getName().toLowerCase())
                        .orElseThrow(() -> new AccessDeniedException("Only drivers can accept rides."));
                if (driverId != null && !authDriver.getId().equals(driverId)) {
                    throw new AccessDeniedException("You cannot accept a ride on behalf of another driver.");
                }
                return authDriver;
            }
        }
        if (driverId == null) {
            throw new RuntimeException("driverId is required to accept a ride!");
        }
        return driverRepository.findById(driverId)
                .orElseThrow(() -> new RuntimeException("Driver not found with id: " + driverId));
    }

    private void verifyAssignedDriverOrAdmin(Ride ride) {
        Authentication auth = getActiveAuth();
        if (auth == null || hasRole(auth, "ROLE_ADMIN")) {
            return;
        }
        if (ride.getDriver() == null || !ride.getDriver().getEmail().equalsIgnoreCase(auth.getName())) {
            throw new AccessDeniedException("Only the assigned driver can perform this action.");
        }
    }

    private void verifyRiderOrDriverOrAdmin(Ride ride) {
        Authentication auth = getActiveAuth();
        if (auth == null || hasRole(auth, "ROLE_ADMIN")) {
            return;
        }
        String email = auth.getName();
        boolean isRider = ride.getRider() != null && ride.getRider().getEmail().equalsIgnoreCase(email);
        boolean isDriver = ride.getDriver() != null && ride.getDriver().getEmail().equalsIgnoreCase(email);
        if (!isRider && !isDriver) {
            throw new AccessDeniedException("You do not have permission to cancel this ride.");
        }
    }

    private Authentication getActiveAuth() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return auth;
    }

    private boolean hasRole(Authentication auth, String role) {
        return auth.getAuthorities().stream().anyMatch(a -> role.equals(a.getAuthority()));
    }
}