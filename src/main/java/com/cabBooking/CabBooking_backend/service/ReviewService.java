package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.entity.Review;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.repository.ReviewRepository;
import com.cabBooking.CabBooking_backend.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private RideRepository rideRepository;

    @Transactional
    public Review createReview(Long rideId, int rating, String comment) {
        if (rideId == null) {
            throw new RuntimeException("Ride ID is required to submit a review!");
        }

        if (rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5 stars! Provided: " + rating);
        }

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));

        if (!"COMPLETED".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Reviews can only be given for completed rides! Current ride status: " + ride.getStatus());
        }

        // Prevent Duplicate Reviews
        if (reviewRepository.findByRideId(rideId).isPresent()) {
            throw new RuntimeException("A review has already been submitted for ride id: " + rideId);
        }

        Review review = new Review();
        review.setRide(ride);
        review.setRating(rating);
        review.setFeedback(comment != null ? comment.trim() : "");
        review.setCreatedAt(LocalDateTime.now());

        return reviewRepository.save(review);
    }

    public Review getReviewByRideId(Long rideId) {
        return reviewRepository.findByRideId(rideId)
                .orElseThrow(() -> new RuntimeException("Review not found for ride id: " + rideId));
    }
}