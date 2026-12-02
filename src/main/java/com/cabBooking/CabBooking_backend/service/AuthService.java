package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.dto.AuthResponse;
import com.cabBooking.CabBooking_backend.dto.LoginRequest;
import com.cabBooking.CabBooking_backend.dto.RegisterRequest;
import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Role;
import com.cabBooking.CabBooking_backend.entity.User;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.UserRepository;
import com.cabBooking.CabBooking_backend.security.JWTTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JWTTokenProvider tokenProvider;
    @Autowired
    private EmailValidationService emailValidationService;

    public User registerUser(User user) {
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required for registration!");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required for registration!");
        }

//        String email = user.getEmail().trim().toLowerCase();
        String email = emailValidationService.validateEmailOrThrow(user.getEmail());
        user.setEmail(email);

        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email is already registered as a user: " + email);
        }
        if (driverRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email is already registered as a driver: " + email);
        }

        if (user.getRole() == Role.ROLE_ADMIN) {
            throw new RuntimeException("Admin role cannot be assigned during public registration.");
        }
        if (user.getRole() == null) {
            user.setRole(Role.ROLE_RIDER);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    public Driver registerDriver(Driver driver) {
        if (driver.getEmail() == null || driver.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required for driver registration!");
        }
        if (driver.getPassword() == null || driver.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required for driver registration!");
        }

//        String email = driver.getEmail().trim().toLowerCase();
        String email = emailValidationService.validateEmailOrThrow(driver.getEmail());
        driver.setEmail(email);

        if (driverRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email is already registered as a driver: " + email);
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email is already registered as a user: " + email);
        }

        driver.setPassword(passwordEncoder.encode(driver.getPassword()));
        driver.setAvailable(true);
        return driverRepository.save(driver);
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new RuntimeException("Name is required!");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required!");
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required!");
        }
        if (request.getPhoneNumber() == null || request.getPhoneNumber().trim().isEmpty()) {
            throw new RuntimeException("Phone number is required!");
        }
        if (request.getRole() == Role.ROLE_ADMIN) {
            throw new RuntimeException("Admin role cannot be assigned during public registration.");
        }

//        String email = request.getEmail().trim().toLowerCase();
        String email = emailValidationService.validateEmailOrThrow(request.getEmail());
        String name = request.getName().trim();
        String phone = request.getPhoneNumber().trim();

        if (userRepository.findByEmail(email).isPresent() || driverRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email is already registered: " + email);
        }

        if (request.getRole() == Role.ROLE_DRIVER) {
            if (request.getVehicleDetails() == null || request.getVehicleDetails().trim().isEmpty()) {
                throw new RuntimeException("Vehicle details are required for driver registration!");
            }

            Driver driver = new Driver();
            driver.setName(name);
            driver.setEmail(email);
            driver.setPassword(passwordEncoder.encode(request.getPassword()));
            driver.setPhnNumber(phone);
            driver.setVehicleDetails(request.getVehicleDetails().trim());
            driver.setAvailable(true);

            Driver savedDriver = driverRepository.save(driver);

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
            String token = tokenProvider.generateToken(authentication);

            return new AuthResponse(token, savedDriver.getId(), savedDriver.getName(), savedDriver.getEmail(), Role.ROLE_DRIVER);
        } else {
            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setPhnNumber(phone);
            user.setRole(Role.ROLE_RIDER);

            User savedUser = userRepository.save(user);

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
            String token = tokenProvider.generateToken(authentication);

            return new AuthResponse(token, savedUser.getId(), savedUser.getName(), savedUser.getEmail(), savedUser.getRole());
        }
    }

    public AuthResponse login(LoginRequest request) {
        if (request.getEmail() == null || request.getPassword() == null) {
            throw new RuntimeException("Email and password cannot be empty!");
        }

        String email = request.getEmail().trim().toLowerCase();

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("Invalid email or password!");
        }

        String token = tokenProvider.generateToken(authentication);

        Long id;
        String name;
        Role role;

        User user = userRepository.findByEmail(email).orElse(null);
        if (user != null) {
            id = user.getId();
            name = user.getName();
            role = user.getRole() != null ? user.getRole() : Role.ROLE_RIDER;
        } else {
            Driver driver = driverRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User or Driver not found with email: " + email));
            id = driver.getId();
            name = driver.getName();
            role = Role.ROLE_DRIVER;
        }

        return new AuthResponse(token, id, name, email, role);
    }
}