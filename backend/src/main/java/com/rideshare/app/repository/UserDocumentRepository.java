package com.rideshare.app.repository;

import com.rideshare.app.model.UserDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserDocumentRepository extends JpaRepository<UserDocument, Long> {
    List<UserDocument> findByUserId(Long userId);

    List<UserDocument> findByUser(com.rideshare.app.model.User user);
}
