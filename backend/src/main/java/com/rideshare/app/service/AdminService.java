package com.rideshare.app.service;

import com.rideshare.app.dto.request.AdminApprovalRequest;
import com.rideshare.app.dto.response.PendingApprovalResponse;
import com.rideshare.app.dto.response.UserResponse;
import com.rideshare.app.model.*;
import com.rideshare.app.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ApprovalRequestRepository approvalRequestRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final LoginCredentialRepository loginCredentialRepository;
    private final AdminRepository adminRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final UserDocumentRepository userDocumentRepository;
    private final DriverDocumentRepository driverDocumentRepository;
    private final RideRepository rideRepository;

    public List<PendingApprovalResponse> getPendingApprovals() {
        List<ApprovalRequest> requests = approvalRequestRepository.findByStatus(ApprovalStatus.PENDING);
        List<PendingApprovalResponse> responses = new ArrayList<>();

        for (ApprovalRequest req : requests) {
            if (req.getEntityType() == ApprovalRequest.EntityType.USER) {
                userRepository.findById(req.getEntityId()).ifPresent(user -> {
                    responses.add(PendingApprovalResponse.builder()
                            .requestId(req.getId())
                            .entityType("USER")
                            .entityId(user.getId())
                            .fullName(user.getFirstName() + " " + user.getLastName())
                            .email(user.getLoginCredential().getEmail())
                            .phone(user.getPhone())
                            .requestDate(req.getRequestDate())
                            .build());
                });
            } else if (req.getEntityType() == ApprovalRequest.EntityType.DRIVER) {
                driverRepository.findById(req.getEntityId()).ifPresent(driver -> {
                    responses.add(PendingApprovalResponse.builder()
                            .requestId(req.getId())
                            .entityType("DRIVER")
                            .entityId(driver.getId())
                            .fullName(driver.getFirstName() + " " + driver.getLastName())
                            .email(driver.getLoginCredential().getEmail())
                            .licenseNumber(driver.getLicenseNumber())
                            .vehicleDetails(driver.getVehicleDetails())
                            .requestDate(req.getRequestDate())
                            .build());
                });
            }
        }
        return responses;
    }

    @Transactional
    public void processApproval(Long requestId, AdminApprovalRequest actionRequest, String adminEmail) {
        ApprovalRequest request = approvalRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (request.getStatus() != ApprovalStatus.PENDING) {
            throw new RuntimeException("Request is already processed.");
        }

        // Get Admin
        LoginCredential adminCred = loginCredentialRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        Admin admin = adminRepository.findById(adminCred.getId()).orElseGet(() -> {
            Admin newAdmin = new Admin();
            newAdmin.setLoginCredential(adminCred);
            newAdmin.setFullName("System Admin");
            newAdmin.setEmployeeId("ADM-RECOVERY");
            return adminRepository.save(newAdmin);
        });

        if ("APPROVE".equalsIgnoreCase(actionRequest.getAction())) {
            approveRequest(request);
        } else if ("REJECT".equalsIgnoreCase(actionRequest.getAction())) {
            rejectRequest(request, actionRequest.getAdminRemark());
        } else {
            throw new RuntimeException("Invalid action");
        }

        request.setProcessedBy(admin);
        request.setProcessedDate(LocalDateTime.now());
        request.setAdminRemark(actionRequest.getAdminRemark());
        approvalRequestRepository.save(request);
    }

    private void approveRequest(ApprovalRequest request) {
        request.setStatus(ApprovalStatus.APPROVED);

        String tempPassword = generateRandomPassword();
        String email = "";

        if (request.getEntityType() == ApprovalRequest.EntityType.USER) {
            User user = userRepository.findById(request.getEntityId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setStatus(ApprovalStatus.APPROVED);
            userRepository.save(user);
            email = user.getLoginCredential().getEmail();

            setTemporaryPassword(user.getLoginCredential(), tempPassword);

        } else if (request.getEntityType() == ApprovalRequest.EntityType.DRIVER) {
            Driver driver = driverRepository.findById(request.getEntityId())
                    .orElseThrow(() -> new RuntimeException("Driver not found"));
            driver.setStatus(ApprovalStatus.APPROVED);
            driverRepository.save(driver);
            email = driver.getLoginCredential().getEmail();

            setTemporaryPassword(driver.getLoginCredential(), tempPassword);
        }

        // System.out.println(">>> VERIFICATION: Generated Temp Password for " + email +
        // ": " + tempPassword);

        emailService.sendApprovalNotification(email, tempPassword);
    }

    private void rejectRequest(ApprovalRequest request, String reason) {
        request.setStatus(ApprovalStatus.REJECTED);
        String email = "";

        if (request.getEntityType() == ApprovalRequest.EntityType.USER) {
            User user = userRepository.findById(request.getEntityId()).orElseThrow();
            user.setStatus(ApprovalStatus.REJECTED);
            userRepository.save(user);
            email = user.getLoginCredential().getEmail();
        } else if (request.getEntityType() == ApprovalRequest.EntityType.DRIVER) {
            Driver driver = driverRepository.findById(request.getEntityId()).orElseThrow();
            driver.setStatus(ApprovalStatus.REJECTED);
            driverRepository.save(driver);
            email = driver.getLoginCredential().getEmail();
        }

        emailService.sendRejectionNotification(email, reason);
    }

    private void setTemporaryPassword(LoginCredential credential, String plainTempPassword) {
        String encodedPwd = passwordEncoder.encode(plainTempPassword);
        // Set as main password so standard login works
        credential.setPassword(encodedPwd);
        // Store as temp password for identification/logic if needed (optional if we
        // just rely on date)
        credential.setTempPassword(encodedPwd);

        // Set expiry to 20 minutes from now
        credential.setTempPasswordExpiry(LocalDateTime.now().plusMinutes(20));
        // Ensure first login flag is true (so they are forced to change it)
        credential.setFirstLogin(true);
        loginCredentialRepository.save(credential);
    }

    private String generateRandomPassword() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            int randomIndex = random.nextInt(chars.length());
            sb.append(chars.charAt(randomIndex));
        }
        return sb.toString();
    }

    public void resetData() {
        approvalRequestRepository.deleteAll();
        userDocumentRepository.deleteAll();
        driverDocumentRepository.deleteAll();
        userRepository.deleteAll();
        driverRepository.deleteAll();
        rideRepository.deleteAll();

        List<LoginCredential> credentials = loginCredentialRepository.findAll();
        for (LoginCredential cred : credentials) {
            if (!cred.getRole().getName().equals("ROLE_ADMIN")) {
                loginCredentialRepository.delete(cred);
            }
        }
    }

    public List<UserResponse> getUsers() {
        List<UserResponse> allUsers = new ArrayList<>();

        // Add Passengers
        List<User> users = userRepository.findAll();
        for (User user : users) {
            String displayName = user.getFirstName() + " " + user.getLastName();
            if (displayName == null || displayName.trim().isEmpty()) {
                displayName = "User " + user.getId();
            }
            String email = user.getLoginCredential() != null ? user.getLoginCredential().getEmail() : "N/A";
            allUsers.add(UserResponse.builder()
                    .id(user.getId())
                    .fullName(displayName)
                    .email(email)
                    .phone(user.getPhone())
                    .address(user.getAddress())
                    .city(user.getCity())
                    .state(user.getState())
                    .country(user.getCountry())
                    .pincode(user.getPincode())
                    .status(user.getStatus().name())
                    .role("PASSENGER")
                    .build());
        }

        // Add Drivers
        List<Driver> drivers = driverRepository.findAll();
        for (Driver driver : drivers) {
            String displayName = driver.getFirstName() + " " + driver.getLastName();
            if (displayName == null || displayName.trim().isEmpty()) {
                if (driver.getFirstName() != null) {
                    displayName = driver.getFirstName()
                            + (driver.getLastName() != null ? " " + driver.getLastName() : "");
                } else {
                    displayName = "Driver " + driver.getId();
                }
            }
            String email = driver.getLoginCredential() != null ? driver.getLoginCredential().getEmail() : "N/A";
            allUsers.add(UserResponse.builder()
                    .id(driver.getId())
                    .fullName(displayName)
                    .email(email)
                    .phone(driver.getPhone())
                    .address(driver.getAddress())
                    .city(driver.getCity())
                    .state(driver.getState())
                    .country(driver.getCountry())
                    .pincode(driver.getPincode())
                    .status(driver.getStatus().name())
                    .role("DRIVER")
                    .build());
        }

        return allUsers;
    }

    public void resetAdminPassword() {
        LoginCredential adminCred = loginCredentialRepository.findByEmail("pullemhemalatha@gmail.com")
                .orElseThrow(() -> new RuntimeException(
                        "Admin account not found. Please restart backend to initialize it."));

        adminCred.setPassword(passwordEncoder.encode("admin123"));
        adminCred.setFirstLogin(false);
        loginCredentialRepository.save(adminCred);
    }

    public com.rideshare.app.dto.response.DashboardStatsResponse getDashboardStats() {
        long totalUsers = userRepository.count();
        long activeDrivers = driverRepository.countByStatus(ApprovalStatus.APPROVED);

        long pendingApprovals = getPendingApprovals().size();

        // Calculate revenue from COMPLETED rides
        List<Ride> completedRides = rideRepository.findByStatus(RideStatus.COMPLETED);
        double revenue = completedRides.stream().mapToDouble(Ride::getPrice).sum();

        return com.rideshare.app.dto.response.DashboardStatsResponse.builder()
                .totalUsers(totalUsers)
                .activeDrivers(activeDrivers)
                .pendingApprovals(pendingApprovals)
                .totalRevenue(revenue)
                .build();
    }

    @Transactional
    public void updateUser(Long id, String role, com.rideshare.app.dto.request.UserUpdateRequest request) {
        if ("PASSENGER".equalsIgnoreCase(role)) {
            User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
            if (request.getStatus() != null) {
                user.setStatus(ApprovalStatus.valueOf(request.getStatus()));
                userRepository.save(user);
            }
        } else if ("DRIVER".equalsIgnoreCase(role)) {
            Driver driver = driverRepository.findById(id).orElseThrow(() -> new RuntimeException("Driver not found"));
            if (request.getStatus() != null) {
                driver.setStatus(ApprovalStatus.valueOf(request.getStatus()));
                driverRepository.save(driver);
            }
        }
    }

    public List<com.rideshare.app.dto.response.ActivityResponse> getRecentActivity() {
        List<ApprovalRequest> requests = approvalRequestRepository.findAll();
        return requests.stream()
                .filter(req -> req.getRequestDate() != null)
                .sorted((a, b) -> b.getRequestDate().compareTo(a.getRequestDate()))
                .limit(10)
                .map(req -> com.rideshare.app.dto.response.ActivityResponse.builder()
                        .type(req.getEntityType() == ApprovalRequest.EntityType.USER ? "New User Registration"
                                : "Driver Application")
                        .description(req.getEntityType() == ApprovalRequest.EntityType.USER
                                ? "New passenger waiting for approval"
                                : "Driver submitted documents")
                        .timestamp(req.getRequestDate())
                        .status(req.getStatus() != null ? req.getStatus().name() : "PENDING")
                        .build())
                .collect(Collectors.toList());
    }

    public void logOrphanRecords() {
        System.out.println("\n=== ORPHAN RECORD CHECK START ===");

        List<LoginCredential> credentials = loginCredentialRepository.findAll();
        boolean issuesFound = false;

        for (LoginCredential lc : credentials) {
            String role = lc.getRole().getName();
            boolean hasProfile = false;

            if ("ROLE_USER".equals(role)) {
                hasProfile = userRepository.findByLoginCredential(lc).isPresent();
                if (!hasProfile) {
                    System.out.printf("ISSUE: LoginCredential ID %d (%s) has ROLE_USER but no User profile.%n",
                            lc.getId(), lc.getEmail());
                    issuesFound = true;
                }
            } else if ("ROLE_DRIVER".equals(role)) {
                hasProfile = driverRepository.findByLoginCredential(lc).isPresent();
                if (!hasProfile) {
                    System.out.printf("ISSUE: LoginCredential ID %d (%s) has ROLE_DRIVER but no Driver profile.%n",
                            lc.getId(), lc.getEmail());
                    issuesFound = true;
                }
            } else if ("ROLE_ADMIN".equals(role)) {
                // Admin might not have a profile table yet, usually fine
            }
        }

        if (!issuesFound) {
            System.out.println("No orphan LoginCredentials found.");
        }
        System.out.println("=== ORPHAN RECORD CHECK END ===\n");
    }

    public void logDatabaseRecords() {
        System.out.println("\n=== DATABASE DUMP START ===");

        System.out.println("\n--- USERS ---");
        List<User> users = userRepository.findAll();
        for (User u : users) {
            String email = u.getLoginCredential() != null ? u.getLoginCredential().getEmail() : "N/A";
            System.out.printf("ID: %d | Name: %s %s | Email: %s | Status: %s | Role: ROLE_USER%n",
                    u.getId(), u.getFirstName(), u.getLastName(), email, u.getStatus());
        }

        System.out.println("\n--- DRIVERS ---");
        List<Driver> drivers = driverRepository.findAll();
        for (Driver d : drivers) {
            String email = d.getLoginCredential() != null ? d.getLoginCredential().getEmail() : "N/A";
            System.out.printf("ID: %d | Name: %s %s | Email: %s | Status: %s | Role: ROLE_DRIVER%n",
                    d.getId(), d.getFirstName(), d.getLastName(), email, d.getStatus());
        }

        System.out.println("\n--- LOGIN CREDENTIALS (RAW) ---");
        List<LoginCredential> creds = loginCredentialRepository.findAll();
        for (LoginCredential lc : creds) {
            System.out.printf("ID: %d | Email: %s | Role: %s | Hash: %s | TempHash: %s | TempExpiry: %s%n",
                    lc.getId(), lc.getEmail(), lc.getRole().getName(),
                    lc.getPassword(), lc.getTempPassword(), lc.getTempPasswordExpiry());
        }

        System.out.println("\n=== DATABASE DUMP END ===\n");
    }

    @Transactional
    public String cleanupOrphanRecords() {
        List<LoginCredential> credentials = loginCredentialRepository.findAll();
        int deletedCount = 0;
        StringBuilder result = new StringBuilder();

        for (LoginCredential lc : credentials) {
            String role = lc.getRole().getName();
            boolean isOrphan = false;

            if ("ROLE_USER".equals(role)) {
                if (!userRepository.findByLoginCredential(lc).isPresent()) {
                    isOrphan = true;
                }
            } else if ("ROLE_DRIVER".equals(role)) {
                if (!driverRepository.findByLoginCredential(lc).isPresent()) {
                    isOrphan = true;
                }
            }

            if (isOrphan) {
                // Prevent deleting Admin or special accounts if any
                if (!lc.getEmail().equals("pullemhemalatha@gmail.com")) {
                    loginCredentialRepository.delete(lc);
                    deletedCount++;
                    result.append(String.format("Deleted Orphan Credential: %s (ID: %d)\n", lc.getEmail(), lc.getId()));
                }
            }
        }

        if (deletedCount == 0) {
            result.append("No orphan records found to clean up.");
        } else {
            result.append(String.format("Cleanup Complete. Total records deleted: %d", deletedCount));
        }
        return result.toString();
    }

    @Transactional
    public String resetAllUserPasswords(String newPassword) {
        String encodedPassword = passwordEncoder.encode(newPassword);
        List<LoginCredential> credentials = loginCredentialRepository.findAll();
        int count = 0;
        for (LoginCredential lc : credentials) {
            // Don't reset Admin password
            if (!lc.getRole().getName().equals("ROLE_ADMIN")) {
                lc.setPassword(encodedPassword);
                // Also clear temp password fields to avoid confusion
                lc.setTempPassword(null);
                lc.setTempPasswordExpiry(null);
                loginCredentialRepository.save(lc);
                count++;
            }
        }
        return "Reset passwords for " + count + " users to '" + newPassword + "'";
    }
}
