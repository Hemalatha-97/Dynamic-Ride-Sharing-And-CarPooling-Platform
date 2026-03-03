package com.rideshare.app.config;

import com.rideshare.app.model.Admin;
import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.model.Role;
import com.rideshare.app.repository.AdminRepository;
import com.rideshare.app.repository.LoginCredentialRepository;
import com.rideshare.app.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Arrays;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final RoleRepository roleRepository;
    private final LoginCredentialRepository loginCredentialRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    private final com.rideshare.app.repository.UserRepository userRepository;
    private final com.rideshare.app.repository.DriverRepository driverRepository;
    private final PlatformTransactionManager transactionManager;

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            new TransactionTemplate(transactionManager).execute(status -> {
                // 1. Init Roles
                List<String> roles = Arrays.asList("ROLE_USER", "ROLE_DRIVER", "ROLE_ADMIN");
                for (String roleName : roles) {
                    if (roleRepository.findByName(roleName).isEmpty()) {
                        Role role = new Role();
                        role.setName(roleName);
                        roleRepository.save(role);
                        System.out.println("Created Role: " + roleName);
                    }
                }

                // 2. Init Admin User
                String adminEmail = "pullemsahasthra@gmail.com";
                String adminPassword = "Saha@93470";

                Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseThrow();

                // 2.1 Get or Create LoginCredential
                LoginCredential credential = loginCredentialRepository.findByEmail(adminEmail)
                        .orElseGet(() -> {
                            LoginCredential newCred = new LoginCredential();
                            newCred.setEmail(adminEmail);
                            newCred.setRole(adminRole);
                            newCred.setFirstLogin(false);
                            // Only set password for NEW account
                            newCred.setPassword(passwordEncoder.encode(adminPassword));
                            return newCred;
                        });

                // For existing account, only update if fields are null/missing (safety)
                if (credential.getRole() == null) credential.setRole(adminRole);
                
                LoginCredential savedCredential = loginCredentialRepository.save(credential);

                // 2.2 Get or Create Admin Entity (Handles Orphan Records)
                Admin admin = adminRepository.findById(savedCredential.getId())
                        .orElseGet(() -> {
                            Admin newAdmin = new Admin();
                            newAdmin.setLoginCredential(savedCredential);
                            return newAdmin;
                        });

                admin.setFullName("System Admin");
                admin.setEmployeeId("ADM-001");
                // Ensure the link is set
                admin.setLoginCredential(savedCredential);

                adminRepository.save(admin);
                System.out.println("Admin account synced (Created/Updated) successfully: " + adminEmail);

                // 3. Init Sample Users
                createSampleUser("user@example.com", "password", "John", "Doe", com.rideshare.app.model.ApprovalStatus.APPROVED);
                createSampleUser("tester@example.com", "password", "Real", "Tester", com.rideshare.app.model.ApprovalStatus.APPROVED);
                createSampleUser("pullemhemalatha@gmail.com", "password", "Hemalatha", "Pullem", com.rideshare.app.model.ApprovalStatus.APPROVED);
                createSampleUser("pullambhalaji@gmail.com", "password", "Balaji", "Pullam", com.rideshare.app.model.ApprovalStatus.APPROVED);

                // 4. Init Sample Drivers
                createSampleDriver("driver@example.com", "password", "Max", "Driver", com.rideshare.app.model.ApprovalStatus.APPROVED);
                createSampleDriver("pushpagolla1@gmail.com", "password", "Pushpa", "Golla", com.rideshare.app.model.ApprovalStatus.APPROVED);

                return null;
            });
        };
    }

    private void createSampleUser(String email, String password, String firstName, String lastName,
            com.rideshare.app.model.ApprovalStatus status) {
        if (loginCredentialRepository.findByEmail(email).isPresent()) {
            return;
        }

        Role role = roleRepository.findByName("ROLE_USER").orElseThrow();

        LoginCredential credential = new LoginCredential();
        credential.setEmail(email);
        credential.setPassword(passwordEncoder.encode(password));
        credential.setRole(role);
        credential.setFirstLogin(false);

        credential = loginCredentialRepository.save(credential);

        com.rideshare.app.model.User user = new com.rideshare.app.model.User();
        user.setLoginCredential(credential);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setPhone("1234567890");
        user.setStatus(status);

        userRepository.save(user);
        System.out.println("Created User: " + email + " Status: " + status);
    }

    private void createSampleDriver(String email, String password, String firstName, String lastName,
            com.rideshare.app.model.ApprovalStatus status) {
        if (loginCredentialRepository.findByEmail(email).isPresent()) {
            return;
        }

        Role role = roleRepository.findByName("ROLE_DRIVER").orElseThrow();

        LoginCredential credential = new LoginCredential();
        credential.setEmail(email);
        credential.setPassword(passwordEncoder.encode(password));
        credential.setRole(role);
        credential.setFirstLogin(false);

        credential = loginCredentialRepository.save(credential);

        com.rideshare.app.model.Driver driver = new com.rideshare.app.model.Driver();
        driver.setLoginCredential(credential);
        driver.setFirstName(firstName);
        driver.setLastName(lastName);
        driver.setPhone("0987654321");
        driver.setLicenseNumber("LIC-" + System.currentTimeMillis());
        driver.setVehicleDetails("Toyota Prius - Blue");
        driver.setStatus(status);

        driverRepository.save(driver);
        System.out.println("Created Driver: " + email + " Status: " + status);
    }
}
