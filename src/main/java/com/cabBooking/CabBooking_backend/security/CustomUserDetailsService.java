package com.cabBooking.CabBooking_backend.security;


import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Role;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.UserRepository;
import com.cabBooking.CabBooking_backend.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Collections;
import java.util.Locale;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;


    //this is the method spring security automatically triggers when a user tries to log in.
    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        User user = userRepository.findByEmail(email).orElse(null);

        if (user != null) {
            String role = user.getRole() != null
                    ? user.getRole().name()
                    : Role.ROLE_RIDER.name();

            return org.springframework.security.core.userdetails.User
                    .withUsername(user.getEmail())
                    .password(user.getPassword())
                    .authorities(role)
                    .build();
        }

        Driver driver = driverRepository.findByEmail(email).orElse(null);

        if (driver != null) {
            return org.springframework.security.core.userdetails.User
                    .withUsername(driver.getEmail())
                    .password(driver.getPassword())
                    .authorities(Role.ROLE_DRIVER.name())
                    .build();
        }

        throw new UsernameNotFoundException(
                "No user or driver found with email: " + email
        );
    }
}
