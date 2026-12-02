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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class UserService {

    private static final Set<String> ACTIVE_STATUSES = Set.of("REQUESTED", "ACCEPTED", "ONGOING");

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // 1. Get user profile by ID
    public User getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        verifyOwnershipOrAdmin(user);
        return user;
    }

    // 2. Get user profile by Email
    public User getUserByEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new RuntimeException("Email cannot be empty!");
        }
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        verifyOwnershipOrAdmin(user);
        return user;
    }

    // 3. Update User Profile details (null-safe partial updates)
    @Transactional
    public User updateUser(Long userId, User updatedDetails) {
        if (updatedDetails == null) {
            throw new RuntimeException("Update details cannot be empty!");
        }

        User user = getUserById(userId);

        if (updatedDetails.getName() != null && !updatedDetails.getName().trim().isEmpty()) {
            user.setName(updatedDetails.getName().trim());
        }

        if (updatedDetails.getPhnNumber() != null && !updatedDetails.getPhnNumber().trim().isEmpty()) {
            user.setPhnNumber(updatedDetails.getPhnNumber().trim());
        }

        if (updatedDetails.getPassword() != null && !updatedDetails.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(updatedDetails.getPassword()));
        }

        return userRepository.save(user);
    }

    // 4. Get all rides booked by a specific user (newest first)
    public List<Ride> getUserRides(Long userId) {
        User user = getUserById(userId);
        return rideRepository.findByRider(user).stream()
                .sorted(Comparator.comparing(
                        Ride::getCreatedAt,
                        Comparator.nullsFirst(Comparator.naturalOrder())
                ).reversed())
                .toList();
    }

    // 5. Get currently active ride for a rider (used to restore state on refresh)
    public Optional<Ride> getActiveRide(Long userId) {
        User user = getUserById(userId);
        return rideRepository.findByRider(user).stream()
                .filter(ride -> ride.getStatus() != null && ACTIVE_STATUSES.contains(ride.getStatus().toUpperCase()))
                .max(Comparator.comparing(
                        Ride::getCreatedAt,
                        Comparator.nullsFirst(Comparator.naturalOrder())
                ));
    }

    // 6. Permanently delete rider account & associated rides/payments/reviews
    @Transactional
    public void deleteUser(Long userId) {
        User user = getUserById(userId);
        List<Ride> rides = rideRepository.findByRider(user);

        for (Ride ride : rides) {
            if ("ONGOING".equalsIgnoreCase(ride.getStatus())) {
                throw new RuntimeException("Cannot delete account while a ride is ongoing. Complete it first.");
            }
            if ("ACCEPTED".equalsIgnoreCase(ride.getStatus()) && ride.getDriver() != null) {
                Driver driver = ride.getDriver();
                driver.setAvailable(true);
                driverRepository.save(driver);
            }
        }

        rideRepository.deleteAll(rides);
        rideRepository.flush();
        userRepository.delete(user);
    }

    // Prevent a logged-in user from reading or editing someone else's account
    private void verifyOwnershipOrAdmin(User targetUser) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return;
        }
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin && !targetUser.getEmail().equalsIgnoreCase(auth.getName())) {
            throw new AccessDeniedException("You do not have permission to access this user's data.");
        }
    }
}