package com.pawbridge.service;

import com.pawbridge.model.Application;
import com.pawbridge.model.ApplicationStatus;
import com.pawbridge.model.Pet;
import com.pawbridge.model.PetStatus;
import com.pawbridge.model.User;
import com.pawbridge.repository.ApplicationRepository;
import com.pawbridge.repository.PetRepository;
import com.pawbridge.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private PetRepository petRepository;

    @Autowired
    private UserRepository userRepository;

    public Application submitApplication(Application application, Long userId, Long petId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new RuntimeException("Pet not found"));

        if (pet.getStatus() != PetStatus.AVAILABLE) {
            throw new RuntimeException("Pet is not available for adoption");
        }

        // Check if user already has a pending or approved application for this pet
        List<Application> existingApps = applicationRepository.findByUserAndPet(user, pet);
        boolean hasActiveApplication = existingApps.stream()
                .anyMatch(app -> app.getStatus() == ApplicationStatus.PENDING
                        || app.getStatus() == ApplicationStatus.APPROVED);

        if (hasActiveApplication) {
            // Find the status to report
            ApplicationStatus status = existingApps.stream()
                    .filter(app -> app.getStatus() == ApplicationStatus.PENDING
                            || app.getStatus() == ApplicationStatus.APPROVED)
                    .findFirst()
                    .get()
                    .getStatus();
            throw new RuntimeException("You already have a " + status + " application for this pet.");
        }

        application.setUser(user);
        application.setPet(pet);
        application.setStatus(ApplicationStatus.PENDING);

        return applicationRepository.save(application);
    }

    public ApplicationStatus getApplicationStatus(Long userId, Long petId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new RuntimeException("Pet not found"));

        List<Application> apps = applicationRepository.findByUserAndPet(user, pet);

        if (apps.isEmpty()) {
            return null;
        }

        // Priority: APPROVED > PENDING > REJECTED
        if (apps.stream().anyMatch(app -> app.getStatus() == ApplicationStatus.APPROVED)) {
            return ApplicationStatus.APPROVED;
        }
        if (apps.stream().anyMatch(app -> app.getStatus() == ApplicationStatus.PENDING)) {
            return ApplicationStatus.PENDING;
        }
        return ApplicationStatus.REJECTED;
    }

    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    public List<Application> getUserApplications(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return applicationRepository.findByUser(user);
    }

    @Transactional
    public Application updateApplicationStatus(Long applicationId, ApplicationStatus status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(status);
        Application savedApp = applicationRepository.save(application);

        if (status == ApplicationStatus.APPROVED) {
            Pet pet = application.getPet();
            pet.setStatus(PetStatus.ADOPTED);
            petRepository.save(pet);

            // Reject other pending applications for this pet?
            // For simplicity, we'll leave them as pending or manual reject,
            // but ideally we should reject others.
            List<Application> otherApps = applicationRepository.findByPetId(pet.getId());
            for (Application app : otherApps) {
                if (!app.getId().equals(applicationId) && app.getStatus() == ApplicationStatus.PENDING) {
                    app.setStatus(ApplicationStatus.REJECTED);
                    applicationRepository.save(app);
                }
            }
        }

        return savedApp;
    }
}
