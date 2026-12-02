package com.cabBooking.CabBooking_backend.repository;


import com.cabBooking.CabBooking_backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review,Long> {

    // Find review/rating details associated with a specific ride ID
    Optional<Review> findByRideId(Long rideId);

}
