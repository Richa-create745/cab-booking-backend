package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.dto.ReviewRequest;
import com.cabBooking.CabBooking_backend.entity.Review;
import com.cabBooking.CabBooking_backend.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping("/create")
    public ResponseEntity<Review> createReview(
            @RequestBody(required = false) ReviewRequest bodyRequest,
            @RequestParam(required = false) Long rideId,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String comment) {

        Long effectiveRideId = (bodyRequest != null && bodyRequest.getRideId() != null)
                ? bodyRequest.getRideId() : rideId;
        Integer effectiveRating = (bodyRequest != null && bodyRequest.getRating() != null)
                ? bodyRequest.getRating() : rating;
        String effectiveComment = (bodyRequest != null && bodyRequest.getComment() != null)
                ? bodyRequest.getComment() : comment;

        if (effectiveRideId == null || effectiveRating == null) {
            throw new RuntimeException("rideId and rating (1-5) are required to submit a review!");
        }

        Review review = reviewService.createReview(effectiveRideId, effectiveRating, effectiveComment);
        return new ResponseEntity<>(review, HttpStatus.CREATED);
    }

    @GetMapping("/ride/{rideId}")
    public ResponseEntity<Review> getReviewByRideId(@PathVariable Long rideId) {
        Review review = reviewService.getReviewByRideId(rideId);
        return ResponseEntity.ok(review);
    }
}