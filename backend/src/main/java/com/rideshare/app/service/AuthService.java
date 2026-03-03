package com.rideshare.app.service;

import com.rideshare.app.dto.request.LoginRequest;
import com.rideshare.app.dto.request.PasswordChangeRequest;
import com.rideshare.app.dto.request.RegistrationRequest;
import com.rideshare.app.dto.response.JwtResponse;
import com.rideshare.app.model.*;
import com.rideshare.app.repository.*;
import com.rideshare.app.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Collections;
import java.util.List;
// removed unused import

@Service
@RequiredArgsConstructor
public class AuthService {

    private final LoginCredentialRepository loginCredentialRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final RoleRepository roleRepository;
    private final ApprovalRequestRepository approvalRequestRepository;
    private final UserDocumentRepository userDocumentRepository;
    private final DriverDocumentRepository driverDocumentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    private static final String UPLOAD_DIR = "uploads/";

    @Transactional
    public void registerPassenger(RegistrationRequest request) {
        if (loginCredentialRepository.existsByEmail(request.getEmail())) {
            LoginCredential existing = loginCredentialRepository.findByEmail(request.getEmail()).get();
            String role = existing.getRole().getName();
            // Check if it's an orphan (incomplete registration)
            boolean isOrphan = false;
            if ("ROLE_USER".equals(role) && !userRepository.findByLoginCredential(existing).isPresent())
                isOrphan = true;
            if ("ROLE_DRIVER".equals(role) && !driverRepository.findByLoginCredential(existing).isPresent())
                isOrphan = true;

            if (isOrphan) {
                // Auto-cleanup orphan to allow re-registration (Self-healing)
                loginCredentialRepository.delete(existing);
                // Proceed with registration is tricky in void method without restart,
                // but at least next attempt will work.
                throw new RuntimeException(
                        "Previous incomplete registration found and cleaned up. Please try registering again.");
            }

            throw new RuntimeException("Email already exists");
        }

        // Generate a random placeholder password (user will get temp password on
        // approval)
        String placeholderPassword = java.util.UUID.randomUUID().toString();
        LoginCredential credential = createLoginCredential(request.getEmail(), placeholderPassword, "ROLE_USER");

        User user = new User();
        user.setLoginCredential(credential);
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        user.setDob(request.getDob());
        user.setGender(request.getGender());
        user.setAddress(request.getAddress());
        user.setCity(request.getCity());
        user.setState(request.getState());
        user.setCountry(request.getCountry());
        user.setPincode(request.getPincode());
        user.setStatus(ApprovalStatus.PENDING);

        user = userRepository.save(user);

        // Handle Documents
        if (request.getDocuments() != null) {
            List<UserDocument> documents = new ArrayList<>();
            for (RegistrationRequest.DocumentRequest docReq : request.getDocuments()) {
                String filePath = saveDocument(docReq, "user_" + user.getId());
                UserDocument doc = new UserDocument();
                doc.setUser(user);
                doc.setDocType(docReq.getDocType());
                doc.setFilePath(filePath);
                documents.add(doc);
            }
            userDocumentRepository.saveAll(documents);
        }

        createApprovalRequest(user.getId(), ApprovalRequest.EntityType.USER);
    }

    @Transactional
    public void registerDriver(RegistrationRequest request) {
        if (loginCredentialRepository.existsByEmail(request.getEmail())) {
            LoginCredential existing = loginCredentialRepository.findByEmail(request.getEmail()).get();
            String role = existing.getRole().getName();

            boolean isOrphan = false;
            if ("ROLE_USER".equals(role) && !userRepository.findByLoginCredential(existing).isPresent())
                isOrphan = true;
            if ("ROLE_DRIVER".equals(role) && !driverRepository.findByLoginCredential(existing).isPresent())
                isOrphan = true;

            if (isOrphan) {
                loginCredentialRepository.delete(existing);
                throw new RuntimeException(
                        "Previous incomplete registration found and cleaned up. Please try registering again.");
            }

            throw new RuntimeException("Email already exists");
        }

        // Generate a random placeholder password (user will get temp password on
        // approval)
        String placeholderPassword = java.util.UUID.randomUUID().toString();
        LoginCredential credential = createLoginCredential(request.getEmail(), placeholderPassword, "ROLE_DRIVER");

        Driver driver = new Driver();
        driver.setLoginCredential(credential);
        driver.setFirstName(request.getFirstName());
        driver.setLastName(request.getLastName());
        driver.setPhone(request.getPhone());
        driver.setDob(request.getDob());
        driver.setGender(request.getGender());

        driver.setAddress(request.getAddress());
        driver.setCity(request.getCity());
        driver.setState(request.getState());
        driver.setCountry(request.getCountry());
        driver.setPincode(request.getPincode());

        // Education
        EducationDetails edu = new EducationDetails();
        edu.setSchool10th(request.getSchool10th());
        edu.setYear10th(request.getYear10th());
        edu.setPercentage10th(request.getPercentage10th());
        edu.setCollege12th(request.getCollege12th());
        edu.setYear12th(request.getYear12th());
        edu.setPercentage12th(request.getPercentage12th());
        edu.setGradCollege(request.getGradCollege());
        edu.setGradYear(request.getGradYear());
        edu.setGradPercentage(request.getGradPercentage());

        // Link bidirectional or unidirectional? Driver owns relation.
        driver.setEducation(edu);

        // License/Vehicle might be null now as they are removed from form
        // Set defaults to avoid DB NOT NULL constraint violations if schema wasn't
        // updated
        driver.setLicenseNumber(request.getLicenseNumber() != null ? request.getLicenseNumber() : "Pending");
        driver.setVehicleDetails(request.getVehicleDetails() != null ? request.getVehicleDetails() : "Pending");

        driver.setStatus(ApprovalStatus.PENDING);

        driver = driverRepository.save(driver);

        // Handle Documents
        if (request.getDocuments() != null && !request.getDocuments().isEmpty()) {
            List<DriverDocument> documents = new ArrayList<>();
            for (RegistrationRequest.DocumentRequest docReq : request.getDocuments()) {
                String filePath = saveDocument(docReq, "driver_" + driver.getId());
                DriverDocument doc = new DriverDocument();
                doc.setDriver(driver);
                doc.setDocType(docReq.getDocType());
                doc.setFilePath(filePath);
                documents.add(doc);
            }
            driverDocumentRepository.saveAll(documents);
        }

        createApprovalRequest(driver.getId(), ApprovalRequest.EntityType.DRIVER);
    }

    private LoginCredential createLoginCredential(String email, String password, String roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));

        LoginCredential credential = new LoginCredential();
        credential.setEmail(email);
        // Use provided password (encoded)
        credential.setPassword(passwordEncoder.encode(password));
        credential.setRole(role);
        credential.setFirstLogin(true);
        return loginCredentialRepository.save(credential);
    }

    private String saveDocument(RegistrationRequest.DocumentRequest docReq, String prefix) {
        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String filename = prefix + "_" + System.currentTimeMillis() + "_" + docReq.getFileName();
            Path filePath = uploadPath.resolve(filename);

            byte[] decodedBytes = Base64.getDecoder().decode(docReq.getBase64Content());
            try (FileOutputStream fos = new FileOutputStream(filePath.toFile())) {
                fos.write(decodedBytes);
            }

            return filePath.toString();
        } catch (IOException e) {
            throw new RuntimeException("Failed to save document: " + e.getMessage());
        }
    }

    private void createApprovalRequest(Long entityId, ApprovalRequest.EntityType type) {
        ApprovalRequest request = new ApprovalRequest();
        request.setEntityId(entityId);
        request.setEntityType(type);
        request.setStatus(ApprovalStatus.PENDING);
        request.setRequestDate(LocalDateTime.now());
        approvalRequestRepository.save(request);
    }

    public JwtResponse login(LoginRequest loginRequest) {
        String email = loginRequest.getEmail().trim().toLowerCase();
        String password = loginRequest.getPassword().trim();

        System.out.println("DEBUG_AUTH: Login attempt starting for: " + email);

        Authentication authentication;
        try {
            // Standard BCrypt authentication
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, password));
            System.out.println("DEBUG_AUTH: Standard authentication successful for: " + email);

        } catch (org.springframework.security.authentication.DisabledException e) {
            System.out.println("DEBUG_AUTH: Account disabled for: " + email + ". Determining reason...");
            LoginCredential credential = loginCredentialRepository.findByEmail(email).orElse(null);
            if (credential != null) {
                if ("ROLE_USER".equals(credential.getRole().getName())) {
                    User user = userRepository.findByLoginCredential(credential).orElse(null);
                    if (user != null && user.getStatus() == ApprovalStatus.PENDING) {
                        throw new org.springframework.security.authentication.DisabledException(
                                "Registration is successful. Please wait for admin approval.");
                    }
                } else if ("ROLE_DRIVER".equals(credential.getRole().getName())) {
                    Driver driver = driverRepository.findByLoginCredential(credential).orElse(null);
                    if (driver != null && driver.getStatus() == ApprovalStatus.PENDING) {
                        throw new org.springframework.security.authentication.DisabledException(
                                "Registration is successful. Please wait for admin approval.");
                    }
                }
            }
            throw new org.springframework.security.authentication.DisabledException(
                    "Your application has been rejected. Please register with a different email.");

        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            System.out.println("DEBUG_AUTH: BCrypt match failed. Attempting plain-text fallback for: " + email);

            LoginCredential credential = loginCredentialRepository.findByEmail(email)
                    .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException(
                            "Invalid email or password"));

            // Fallback: Check if password matches as plain text
            // ONLY if the stored password doesn't look like a BCrypt hash (starts with $2a$
            // or $2b$)
            String storedPwd = credential.getPassword();
            boolean looksLikeHash = storedPwd != null && (storedPwd.startsWith("$2a$") || storedPwd.startsWith("$2b$"));

            if (!looksLikeHash && password.equals(storedPwd)) {
                System.out.println("DEBUG_AUTH: Plain text match for: " + email + ". Migrating to BCrypt.");

                // Re-encode and save
                credential.setPassword(passwordEncoder.encode(password));
                loginCredentialRepository.save(credential);

                // Re-authenticate (now with BCrypt)
                authentication = authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(email, password));
            } else {
                throw new org.springframework.security.authentication.BadCredentialsException(
                        "Invalid email or password");
            }

        } catch (Exception e) {
            System.out.println("DEBUG_AUTH: Unexpected login error: " + e.getMessage());
            throw new RuntimeException("Login service encountered an error");
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);

        LoginCredential credential = loginCredentialRepository.findByEmail(email).get();

        // Check Account Status (PENDING/REJECTED)
        if (credential.getRole().getName().equals("ROLE_USER")) {
            User user = userRepository.findByLoginCredential(credential)
                    .orElseThrow(() -> new RuntimeException("User record not found"));
            if (user.getStatus() == ApprovalStatus.PENDING) {
                throw new RuntimeException("Registration is successful. Please wait for admin approval.");
            }
            if (user.getStatus() == ApprovalStatus.REJECTED) {
                throw new RuntimeException(
                        "Your application has been rejected. Please register with a different email.");
            }
        } else if (credential.getRole().getName().equals("ROLE_DRIVER")) {
            Driver driver = driverRepository.findByLoginCredential(credential)
                    .orElseThrow(() -> new RuntimeException("Driver record not found"));
            if (driver.getStatus() == ApprovalStatus.PENDING) {
                throw new RuntimeException("Registration is successful. Please wait for admin approval.");
            }
            if (driver.getStatus() == ApprovalStatus.REJECTED) {
                throw new RuntimeException(
                        "Your application has been rejected. Please register with a different email.");
            }
        }

        String jwtToken = jwtTokenProvider.generateToken(authentication, credential.isFirstLogin());

        String fullName = "";
        String phone = "";
        String address = "";

        if (credential.getRole().getName().equals("ROLE_USER")) {
            User user = userRepository.findByLoginCredential(credential).orElse(null);
            if (user != null) {
                fullName = user.getFirstName() + " " + user.getLastName();
                phone = user.getPhone();
                address = user.getAddress();
            }
        } else if (credential.getRole().getName().equals("ROLE_DRIVER")) {
            Driver driver = driverRepository.findByLoginCredential(credential).orElse(null);
            if (driver != null) {
                fullName = driver.getFirstName() + " " + driver.getLastName();
                phone = driver.getPhone();
                address = driver.getAddress();
            }
        } else {
            fullName = "Administrator";
        }

        return new JwtResponse(
                jwtToken,
                credential.getId(),
                credential.getEmail(),
                Collections.singletonList(credential.getRole().getName()),
                credential.isFirstLogin(),
                fullName,
                phone,
                address);
    }

    public void changePassword(String email, PasswordChangeRequest request) {
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        credential.setPassword(passwordEncoder.encode(request.getNewPassword()));
        credential.setFirstLogin(false);
        credential.setTempPassword(null);
        credential.setTempPasswordExpiry(null);
        loginCredentialRepository.save(credential);
    }

    @Transactional
    public void cleanupAccount(String email) {
        LoginCredential credential = loginCredentialRepository.findByEmail(email).orElse(null);
        if (credential != null) {
            // Delete associated entities first if necessary, but cascade should handle it?
            // User/Driver are owners or owned?
            // Driver owns LoginCredential (FK in Driver). User owns (MapsId).
            // Actually, Driver has FK to Credential. User has FK to Credential (MapsId
            // makes them share ID).

            // If we delete User/Driver, we should also delete Credential?
            // If we delete Credential, what happens?

            // Let's rely on finding the User/Driver and deleting them.
            if ("ROLE_USER".equals(credential.getRole().getName())) {
                userRepository.findByLoginCredential(credential).ifPresent(userRepository::delete);
            } else if ("ROLE_DRIVER".equals(credential.getRole().getName())) {
                driverRepository.findByLoginCredential(credential).ifPresent(driverRepository::delete);
            }

            // Also delete credential if it's not cascaded from User/Driver deletion
            // (Driver->Cred is uni-directional OneToOne owner side is Driver?)
            // Driver: @OneToOne @JoinColumn(name="credential_id") private LoginCredential
            // loginCredential;
            // Driver owns the relationship? Yes.
            // So deleting Driver should delete Credential if CascadeType.ALL?
            // Driver.java doesn't have CascadeType.ALL on loginCredential.

            // So we need to delete Credential explicitly if not deleted.
            if (loginCredentialRepository.existsById(credential.getId())) {
                loginCredentialRepository.delete(credential);
            }
        }
    }

    @Transactional(readOnly = true)
    public JwtResponse getProfile(String email) {
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String fullName = "";
        String phone = "";
        String address = "";

        if (credential.getRole().getName().equals("ROLE_USER")) {
            User user = userRepository.findByLoginCredential(credential).orElse(null);
            if (user != null) {
                fullName = user.getFirstName() + " " + user.getLastName();
                phone = user.getPhone();
                address = user.getAddress();
            }
        } else if (credential.getRole().getName().equals("ROLE_DRIVER")) {
            Driver driver = driverRepository.findByLoginCredential(credential).orElse(null);
            if (driver != null) {
                fullName = driver.getFirstName() + " " + driver.getLastName();
                phone = driver.getPhone();
                address = driver.getAddress();
            }
        } else {
            fullName = "Administrator";
        }

        return new JwtResponse(
                "",
                credential.getId(),
                credential.getEmail(),
                Collections.singletonList(credential.getRole().getName()),
                credential.isFirstLogin(),
                fullName,
                phone,
                address);
    }
}
