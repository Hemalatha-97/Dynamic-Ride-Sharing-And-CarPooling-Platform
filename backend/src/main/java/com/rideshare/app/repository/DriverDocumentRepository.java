package com.rideshare.app.repository;

import com.rideshare.app.model.DriverDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DriverDocumentRepository extends JpaRepository<DriverDocument, Long> {
    List<DriverDocument> findByDriverId(Long driverId);

    List<DriverDocument> findByDriver(com.rideshare.app.model.Driver driver);
}
