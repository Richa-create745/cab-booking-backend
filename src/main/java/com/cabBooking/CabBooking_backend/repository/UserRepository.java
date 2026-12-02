package com.cabBooking.CabBooking_backend.repository;

import com.cabBooking.CabBooking_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Custom query method to find a user by their email address (useful for login/auth)
    Optional<User> findByEmail(String email);
}