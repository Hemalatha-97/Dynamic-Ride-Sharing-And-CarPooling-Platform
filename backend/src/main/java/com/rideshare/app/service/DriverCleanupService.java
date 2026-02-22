package com.rideshare.app.service;

import com.rideshare.app.model.Driver;
import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.model.Role;
import com.rideshare.app.repository.DriverRepository;
import com.rideshare.app.repository.LoginCredentialRepository;
import com.rideshare.app.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverCleanupService {

    private final DriverRepository driverRepository;
    private final LoginCredentialRepository loginCredentialRepository;
    private final RoleRepository roleRepository;

    @Transactional
    public String fixDriverRoles() {
        List<Driver> drivers = driverRepository.findAll();
        int updatedCount = 0;
        Role driverRole = roleRepository.findByName("ROLE_DRIVER")
                .orElseThrow(() -> new RuntimeException("ROLE_DRIVER not found"));

        for (Driver driver : drivers) {
            LoginCredential credential = driver.getLoginCredential();
            if (credential != null && !credential.getRole().getName().equals("ROLE_DRIVER")) {
                credential.setRole(driverRole);
                loginCredentialRepository.save(credential);
                updatedCount++;
            }
        }
        return "Scanned " + drivers.size() + " drivers. Updated roles for " + updatedCount + " drivers.";
    }
}
