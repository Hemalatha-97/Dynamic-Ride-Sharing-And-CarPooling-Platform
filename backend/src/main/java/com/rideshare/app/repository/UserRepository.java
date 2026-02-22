package com.rideshare.app.repository;

import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByLoginCredential(LoginCredential loginCredential);

    Optional<User> findByLoginCredential_Email(String email);
}
