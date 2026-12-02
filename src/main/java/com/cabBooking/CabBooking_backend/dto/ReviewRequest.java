package com.cabBooking.CabBooking_backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public class ReviewRequest {

    private Long rideId;
    private Integer rating;

    @JsonAlias({"feedback", "message"})
    private String comment;

    public ReviewRequest() {
    }

    public ReviewRequest(Long rideId, Integer rating, String comment) {
        this.rideId = rideId;
        this.rating = rating;
        this.comment = comment;
    }

    public Long getRideId() {
        return rideId;
    }

    public void setRideId(Long rideId) {
        this.rideId = rideId;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}