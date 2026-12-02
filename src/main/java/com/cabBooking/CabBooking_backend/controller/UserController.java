package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.entity.User;
import com.cabBooking.CabBooking_backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // 1. Get user profile by ID
    @GetMapping("/{userId}")
    public ResponseEntity<User> getUserById(@PathVariable Long userId) {
        User user = userService.getUserById(userId);
        return ResponseEntity.ok(user);
    }

    // 2. Update user profile details
    @PutMapping("/{userId}")
    public ResponseEntity<User> updateUser(@PathVariable Long userId, @RequestBody User updatedDetails) {
        User user = userService.updateUser(userId, updatedDetails);
        return ResponseEntity.ok(user);
    }

    // 3. Get all rides booked by a specific user
    @GetMapping("/{userId}/rides")
    public ResponseEntity<List<Ride>> getUserRides(@PathVariable Long userId) {
        List<Ride> rides = userService.getUserRides(userId);
        return ResponseEntity.ok(rides);
    }

    // 4. Get the user's currently active ride (or 204 No Content if none)
    @GetMapping("/{userId}/rides/active")
    public ResponseEntity<Ride> getActiveUserRide(@PathVariable Long userId) {
        return userService.getActiveRide(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    // 5. Permanently delete rider account
    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        userService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }
}