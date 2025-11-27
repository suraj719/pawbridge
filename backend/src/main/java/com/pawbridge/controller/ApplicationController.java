package com.pawbridge.controller;

import com.pawbridge.model.Application;
import com.pawbridge.model.ApplicationStatus;
import com.pawbridge.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    ApplicationService applicationService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public Application submitApplication(@RequestBody Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("userId").toString());
        Long petId = Long.valueOf(payload.get("petId").toString());
        String description = (String) payload.get("description");
        String address = (String) payload.get("address");

        Application app = new Application();
        app.setDescription(description);
        app.setAddress(address);

        return applicationService.submitApplication(app, userId, petId);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Application> getAllApplications() {
        return applicationService.getAllApplications();
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public List<Application> getUserApplications(@PathVariable Long userId) {
        return applicationService.getUserApplications(userId);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Application updateStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        ApplicationStatus status = ApplicationStatus.valueOf(payload.get("status"));
        return applicationService.updateApplicationStatus(id, status);
    }

    @GetMapping("/status")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> getApplicationStatus(@RequestParam Long userId, @RequestParam Long petId) {
        ApplicationStatus status = applicationService.getApplicationStatus(userId, petId);
        return ResponseEntity.ok(java.util.Collections.singletonMap("status", status));
    }
}
