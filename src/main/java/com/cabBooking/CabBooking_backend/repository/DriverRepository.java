package com.cabBooking.CabBooking_backend.repository;

import com.cabBooking.CabBooking_backend.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver,Long> {
    // Find driver by email for authentication
    Optional<Driver> findByEmail(String email);

    // Find all drivers whose availability status matches (e.g., true = ready for rides)
    List<Driver> findByIsAvailable(boolean isAvailable);

    Driver save(Driver driver);

}
