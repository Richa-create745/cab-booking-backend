package com.cabBooking.CabBooking_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "drivers")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    // WRITE_ONLY prevents exposing hashed password
    @Column(nullable = false)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    @Column(nullable = false)
    private String phnNumber;

    @Column(nullable = false)
    private String vehicleDetails; // e.g. Model, license plate

    @Column(nullable = false)
    private Boolean isAvailable = true; // Tracks if driver can accept new rides

    private LocalDateTime createdAt;

    public Driver() {
    }

    public Driver(Long id, String name, String email, String password, String phnNumber, String vehicleDetails, Boolean isAvailable, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.phnNumber = phnNumber;
        this.vehicleDetails = vehicleDetails;
        this.isAvailable = isAvailable != null ? isAvailable : true;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhnNumber() {
        return phnNumber;
    }

    public void setPhnNumber(String phnNumber) {
        this.phnNumber = phnNumber;
    }

    public String getVehicleDetails() {
        return vehicleDetails;
    }

    public void setVehicleDetails(String vehicleDetails) {
        this.vehicleDetails = vehicleDetails;
    }

    // Null-safe availability check
    public Boolean isAvailable() {
        return Boolean.TRUE.equals(isAvailable);
    }

    public Boolean getIsAvailable() {
        return Boolean.TRUE.equals(isAvailable);
    }

    public void setAvailable(Boolean available) {
        this.isAvailable = available != null ? available : true;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.isAvailable == null) {
            this.isAvailable = true;
        }
    }
}