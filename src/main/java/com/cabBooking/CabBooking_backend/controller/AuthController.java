package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.dto.AuthResponse;
import com.cabBooking.CabBooking_backend.dto.LoginRequest;
import com.cabBooking.CabBooking_backend.dto.RegisterRequest;
import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.User;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.UserRepository;
import com.cabBooking.CabBooking_backend.service.AuthService;
import com.cabBooking.CabBooking_backend.service.EmailOtpService;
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
    private EmailOtpService emailOtpService;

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

    // 5a. Send real-time 6-digit OTP to registered email
    @PostMapping("/forgot-password/send-otp")
    public ResponseEntity<?> sendForgotPasswordOtp(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            emailOtpService.sendForgotPasswordOtp(email);
            return ResponseEntity.ok(Map.of(
                    "message", "OTP sent to " + email.trim().toLowerCase() + ". Valid for 5 minutes."
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", e.getMessage() != null ? e.getMessage() : "Unable to send OTP."));
        }
    }

    // 5b. Verify 6-digit OTP and issue single-use resetToken
    @PostMapping("/forgot-password/verify-otp")
    public ResponseEntity<?> verifyForgotPasswordOtp(@RequestBody Map<String, String> body) {
        try {
            String resetToken = emailOtpService.verifyForgotPasswordOtp(body.get("email"), body.get("otp"));
            return ResponseEntity.ok(Map.of(
                    "resetToken", resetToken,
                    "message", "OTP verified. Enter your new password."
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // 5c. Reset password using verified single-use resetToken
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String resetToken = body.get("resetToken");
        String newPassword = body.get("newPassword");

        if (email == null || resetToken == null || newPassword == null || newPassword.trim().length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("message", "Valid email, OTP verification, and password (min 4 chars) are required."));
        }

        try {
            String verifiedEmail = emailOtpService.consumeResetToken(email, resetToken);

            Optional<User> userOpt = userRepository.findByEmail(verifiedEmail);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setPassword(passwordEncoder.encode(newPassword));
                userRepository.save(user);
                return ResponseEntity.ok(Map.of("message", "Password updated. Sign in with your new password."));
            }

            Optional<Driver> driverOpt = driverRepository.findByEmail(verifiedEmail);
            if (driverOpt.isPresent()) {
                Driver driver = driverOpt.get();
                driver.setPassword(passwordEncoder.encode(newPassword));
                driverRepository.save(driver);
                return ResponseEntity.ok(Map.of("message", "Password updated. Sign in with your new password."));
            }

            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "No account found with this email."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}