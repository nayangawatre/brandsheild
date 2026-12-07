package com.brandshield.inquiry.service;

import com.brandshield.alert.service.EmailNotificationService;
import com.brandshield.exception.ResourceNotFoundException;
import com.brandshield.inquiry.dto.CreateInquiryRequest;
import com.brandshield.inquiry.dto.InquiryResponse;
import com.brandshield.inquiry.entity.Inquiry;
import com.brandshield.inquiry.entity.InquiryStatus;
import com.brandshield.inquiry.repository.InquiryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class InquiryService {

    private final InquiryRepository inquiryRepository;
    private final EmailNotificationService emailNotificationService;

    public InquiryService(
            InquiryRepository inquiryRepository,
            EmailNotificationService emailNotificationService) {
        this.inquiryRepository = inquiryRepository;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public InquiryResponse createInquiry(CreateInquiryRequest request) {
        Inquiry inquiry = new Inquiry();
        inquiry.setFullName(request.fullName().trim());
        inquiry.setEmail(request.email().trim().toLowerCase());
        inquiry.setPhoneNumber(request.phoneNumber().trim());
        inquiry.setCompanyName(request.companyName().trim());
        inquiry.setCompanyWebsite(request.companyWebsite() != null ? request.companyWebsite().trim() : null);
        inquiry.setMessage(request.message() != null ? request.message().trim() : null);
        inquiry.setStatus(InquiryStatus.PENDING);

        Inquiry saved = inquiryRepository.save(inquiry);

        // Notify admin at nayangawatre17@gmail.com
        emailNotificationService.sendAccessInquiryNotification(
                saved.getFullName(),
                saved.getEmail(),
                saved.getPhoneNumber(),
                saved.getCompanyName(),
                saved.getCompanyWebsite(),
                saved.getMessage()
        );

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<InquiryResponse> getAllInquiries(Pageable pageable) {
        return inquiryRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<InquiryResponse> getInquiriesByStatus(InquiryStatus status, Pageable pageable) {
        return inquiryRepository.findByStatus(status, pageable).map(this::mapToResponse);
    }

    @Transactional
    public InquiryResponse updateInquiryStatus(UUID id, InquiryStatus status) {
        Inquiry inquiry = inquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry not found with id: " + id));

        inquiry.setStatus(status);
        Inquiry updated = inquiryRepository.save(inquiry);
        return mapToResponse(updated);
    }

    private InquiryResponse mapToResponse(Inquiry inquiry) {
        return new InquiryResponse(
                inquiry.getId(),
                inquiry.getFullName(),
                inquiry.getEmail(),
                inquiry.getPhoneNumber(),
                inquiry.getCompanyName(),
                inquiry.getCompanyWebsite(),
                inquiry.getMessage(),
                inquiry.getStatus(),
                inquiry.getCreatedAt()
        );
    }
}
