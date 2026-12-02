package com.cabBooking.CabBooking_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "users")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    // WRITE_ONLY ensures password hash is never leaked in JSON responses
    @Column(nullable = false)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    @Column(name = "phn_number", nullable = false)
    private String phnNumber;

    // Defines user role: ROLE_RIDER, ROLE_DRIVER, ROLE_ADMIN
    @Enumerated(EnumType.STRING)
    private Role role;

    // @JsonIgnore stops Jackson from looping infinitely between User and Ride!
    @OneToMany(mappedBy = "rider", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Ride> rides;

    // Account creation timestamp
    private LocalDateTime createdAt;

    public User() {
    }

    // All-args constructor with fixed parameter assignment
    public User(Long id, String name, String email, String password, String phnNo, Role role, List<Ride> rides, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.phnNumber = phnNo; // FIXED: assigned parameter phnNo
        this.role = role;
        this.rides = rides;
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

    public void setPhnNumber(String phnNo) {
        this.phnNumber = phnNo;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public List<Ride> getRides() {
        return rides;
    }

    public void setRides(List<Ride> rides) {
        this.rides = rides;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // Automatically generate creation timestamp before saving to DB
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}