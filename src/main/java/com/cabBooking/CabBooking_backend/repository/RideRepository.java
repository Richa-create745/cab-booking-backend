package com.cabBooking.CabBooking_backend.repository;

import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RideRepository extends JpaRepository<Ride,Long> {

    // Find all rides booked by a specific user/rider ID
    List<Ride> findByRiderId(Long riderId);

    // Find all rides handled by a specific driver ID
    List<Ride> findByDriverId(Long driverId);

    // Find rides based on their status (e.g., REQUESTED, COMPLETED)
    List<Ride> findByStatus(String status);

    List<Ride> findByRider(User user);

    List<Ride> findByDriver(Driver driver);
}
