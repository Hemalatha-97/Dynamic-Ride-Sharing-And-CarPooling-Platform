package com.rideshare.app.repository;

import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.model.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByLoginCredential(LoginCredential loginCredential);

    Optional<Driver> findByLoginCredential_Email(String email);

    long countByStatus(com.rideshare.app.model.ApprovalStatus status);
}
