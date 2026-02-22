package com.rideshare.app.service;

import com.rideshare.app.repository.LoginCredentialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LegacyCleanupService {

    private final LoginCredentialRepository loginCredentialRepository;

    public void cleanupLegacyTables(Long credentialId) {
        try {
            loginCredentialRepository.deleteFromLegacyDriverDocuments(credentialId);
        } catch (Exception e) {
            // Ignore - table might not exist
            System.out.println("Legacy cleanup (docs) ignored: " + e.getMessage());
        }

        try {
            loginCredentialRepository.deleteFromLegacyDriverDocument(credentialId);
        } catch (Exception e) {
            // Ignore
            System.out.println("Legacy cleanup (doc) ignored: " + e.getMessage());
        }

        try {
            loginCredentialRepository.deleteFromLegacyRides(credentialId);
            System.out.println("Legacy cleanup (rides) attempted for cred ID: " + credentialId);
        } catch (Exception e) {
            System.out.println("Legacy cleanup (rides) ignored: " + e.getMessage());
        }

        try {
            loginCredentialRepository.deleteFromLegacyDrivers(credentialId);
            System.out.println("Legacy cleanup (driver) attempted for cred ID: " + credentialId);
        } catch (Exception e) {
            System.out.println("Legacy cleanup (driver) failed: " + e.getMessage());
            // If the table exists but delete failed, we MUST throw to alert the main flow
            // Check if it's a table not found error. If it is, we can ignore.
            if (!e.getMessage().toLowerCase().contains("doesn't exist")
                    && !e.getMessage().toLowerCase().contains("not found")) {
                throw new RuntimeException("Critical legacy cleanup failure: " + e.getMessage(), e);
            }
        }
    }
}
