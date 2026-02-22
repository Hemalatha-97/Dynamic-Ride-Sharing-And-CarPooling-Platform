package com.rideshare.app.security;

import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.repository.LoginCredentialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final LoginCredentialRepository loginCredentialRepository;
    private final com.rideshare.app.repository.UserRepository userRepository;
    private final com.rideshare.app.repository.DriverRepository driverRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        // Check for approval status
        String roleName = credential.getRole().getName();
        if ("ROLE_USER".equals(roleName)) {
            com.rideshare.app.model.User user = userRepository.findByLoginCredential(credential)
                    .orElseThrow(() -> new UsernameNotFoundException("User profile not found"));
            if (user.getStatus() != com.rideshare.app.model.ApprovalStatus.APPROVED) {
                throw new org.springframework.security.authentication.DisabledException(
                        "Account is not approved yet. Please wait for admin approval.");
            }
        } else if ("ROLE_DRIVER".equals(roleName)) {
            com.rideshare.app.model.Driver driver = driverRepository.findByLoginCredential(credential)
                    .orElseThrow(() -> new UsernameNotFoundException("Driver profile not found"));
            if (driver.getStatus() != com.rideshare.app.model.ApprovalStatus.APPROVED) {
                throw new org.springframework.security.authentication.DisabledException(
                        "Account is not approved yet. Please wait for admin approval.");
            }
        }

        List<GrantedAuthority> authorities = Collections.singletonList(
                new SimpleGrantedAuthority(credential.getRole().getName()));

        return new User(credential.getEmail(), credential.getPassword(), authorities);
    }
}
