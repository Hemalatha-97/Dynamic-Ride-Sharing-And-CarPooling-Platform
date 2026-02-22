package com.rideshare.app.repository;

import com.rideshare.app.model.ApprovalRequest;
import com.rideshare.app.model.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ApprovalRequestRepository extends JpaRepository<ApprovalRequest, Long> {
    List<ApprovalRequest> findByStatus(ApprovalStatus status);

    long countByStatus(ApprovalStatus status);
}
