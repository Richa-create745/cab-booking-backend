package com.cabBooking.CabBooking_backend.repository;


import com.cabBooking.CabBooking_backend.entity.Payment;
import com.cabBooking.CabBooking_backend.entity.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment,Long> {
    // Find payment details associated with a specific ride ID
    Optional<Payment> findByRideId(Long rideId);

    Optional<Payment> findByRide(Ride ride);



}
