package com.brandshield.inquiry.repository;

import com.brandshield.inquiry.entity.Inquiry;
import com.brandshield.inquiry.entity.InquiryStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface InquiryRepository extends JpaRepository<Inquiry, UUID> {
    Page<Inquiry> findByStatus(InquiryStatus status, Pageable pageable);
    long countByStatus(InquiryStatus status);
}
