package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.dto.AuthResponse;
import com.cabBooking.CabBooking_backend.dto.LoginRequest;
import com.cabBooking.CabBooking_backend.dto.RegisterRequest;
import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.User;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.UserRepository;
import com.cabBooking.CabBooking_backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // 1. Register a new User (Rider)
    @PostMapping("/register/user")
    public ResponseEntity<User> registerUser(@RequestBody User user) {
        User registeredUser = authService.registerUser(user);
        return new ResponseEntity<>(registeredUser, HttpStatus.CREATED);
    }

    // 2. Register a new Driver
    @PostMapping("/register/driver")
    public ResponseEntity<Driver> registerDriver(@RequestBody Driver driver) {
        Driver registeredDriver = authService.registerDriver(driver);
        return new ResponseEntity<>(registeredDriver, HttpStatus.CREATED);
    }

    // 3. Unified registration endpoint supporting both roles via RegisterRequest DTO
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest registerRequest) {
        AuthResponse response = authService.register(registerRequest);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // 4. Login API for both Riders and Drivers
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest loginRequest) {
        AuthResponse response = authService.login(loginRequest);
        return ResponseEntity.ok(response);
    }

    // 5. Forgot / Reset Password for both Riders and Drivers
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String phoneNumber = body.get("phoneNumber");
        String newPassword = body.get("newPassword");

        if (email == null || phoneNumber == null || newPassword == null || newPassword.trim().length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email, phone number, and valid new password are required."));
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (!phoneNumber.trim().equals(user.getPhnNumber())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Phone number does not match this account."));
            }
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Password updated. Sign in with your new password."));
        }

        Optional<Driver> driverOpt = driverRepository.findByEmail(email.trim());
        if (driverOpt.isPresent()) {
            Driver driver = driverOpt.get();
            if (!phoneNumber.trim().equals(driver.getPhnNumber())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Phone number does not match this account."));
            }
            driver.setPassword(passwordEncoder.encode(newPassword));
            driverRepository.save(driver);
            return ResponseEntity.ok(Map.of("message", "Password updated. Sign in with your new password."));
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "No account found with this email."));
    }
}