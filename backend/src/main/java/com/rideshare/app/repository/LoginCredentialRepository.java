package com.rideshare.app.repository;

import com.rideshare.app.model.LoginCredential;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LoginCredentialRepository extends JpaRepository<LoginCredential, Long> {
    Optional<LoginCredential> findByEmail(String email);

    Boolean existsByEmail(String email);

    @org.springframework.transaction.annotation.Transactional
    void deleteByRole_NameNot(String roleName);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM drivers WHERE id = :id", nativeQuery = true)
    void deleteFromLegacyDrivers(@org.springframework.data.repository.query.Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM driver_documents WHERE driver_id = :id", nativeQuery = true)
    void deleteFromLegacyDriverDocuments(@org.springframework.data.repository.query.Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM driver_document WHERE driver_id = :id", nativeQuery = true)
    void deleteFromLegacyDriverDocument(@org.springframework.data.repository.query.Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM rides WHERE driver_id = :id", nativeQuery = true)
    void deleteFromLegacyRides(@org.springframework.data.repository.query.Param("id") Long id);
}
