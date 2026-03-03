package com.rideshare.app.security;

import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.repository.LoginCredentialRepository;
import com.rideshare.app.repository.UserRepository;
import com.rideshare.app.repository.DriverRepository;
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
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        System.out.println("DEBUG_AUTH: Loading user for authentication: " + email);
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        boolean enabled = true;
        String roleName = credential.getRole().getName();

        if ("ROLE_USER".equals(roleName)) {
            com.rideshare.app.model.User user = userRepository.findByLoginCredential(credential).orElse(null);
            if (user != null) {
                enabled = (user.getStatus() == com.rideshare.app.model.ApprovalStatus.APPROVED);
            }
        } else if ("ROLE_DRIVER".equals(roleName)) {
            com.rideshare.app.model.Driver driver = driverRepository.findByLoginCredential(credential).orElse(null);
            if (driver != null) {
                enabled = (driver.getStatus() == com.rideshare.app.model.ApprovalStatus.APPROVED);
            }
        }

        List<GrantedAuthority> authorities = Collections.singletonList(
                new SimpleGrantedAuthority(roleName));

        // Return User with standard flags. 'enabled' will cause Spring Security to
        // throw DisabledException if false.
        return new User(
                credential.getEmail(),
                credential.getPassword(),
                enabled, // enabled
                true, // accountNonExpired
                true, // credentialsNonExpired
                true, // accountNonLocked
                authorities);
    }
}
