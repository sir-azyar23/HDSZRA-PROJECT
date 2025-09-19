package com.zra.backend.controller;

import com.zra.backend.dto.IssueDto;
import com.zra.backend.entity.User;
import com.zra.backend.entity.IssueStatus;
import com.zra.backend.entity.IssuePriority;
import com.zra.backend.service.IssueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/issues")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class IssueController {
    
    @Autowired
    private IssueService issueService;
    private static final Logger logger = LoggerFactory.getLogger(IssueController.class);
    
    // Get all issues (filtered by user role)
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllIssues(Authentication authentication) {
        try {
            User currentUser = (User) authentication.getPrincipal();
            List<IssueDto> issues = issueService.getAllIssues(currentUser);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issues);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Get issue by ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getIssueById(@PathVariable Long id) {
        try {
            Optional<IssueDto> issue = issueService.getIssueById(id);
            if (issue.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Issue not found");
                return ResponseEntity.status(404).body(response);
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issue.get());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Get issues by user ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getIssuesByUserId(@PathVariable Long userId, Authentication authentication) {
        try {
            User currentUser = (User) authentication.getPrincipal();
            
            // Users can only view their own issues unless they're admin/manager
            if (!currentUser.getRole().name().equals("ADMIN") && 
                !currentUser.getRole().name().equals("MANAGER") && 
                !currentUser.getId().equals(userId)) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Access denied");
                return ResponseEntity.status(403).body(response);
            }
            
            List<IssueDto> issues = issueService.getIssuesByUserId(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issues);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Create new issue - handles both FormData (with image) and JSON (without image)
    @PostMapping
    public ResponseEntity<Map<String, Object>> createIssue(@ModelAttribute CreateIssueRequest request, Authentication authentication) {
        return handleCreateIssue(request, authentication);
    }
    
    // Alternative endpoint for JSON requests (without image)
    @PostMapping(consumes = "application/json")
    public ResponseEntity<Map<String, Object>> createIssueJson(@RequestBody CreateIssueRequest request, Authentication authentication) {
        return handleCreateIssue(request, authentication);
    }
    
    // Common logic for creating issues
    private ResponseEntity<Map<String, Object>> handleCreateIssue(CreateIssueRequest request, Authentication authentication) {
        try {
            if (authentication == null) {
                logger.warn("createIssue called without authentication");
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Authentication required");
                return ResponseEntity.status(401).body(response);
            }
            
            logger.info("createIssue authentication principal: {}", authentication.getPrincipal());
            logger.info("createIssue authorities: {}", authentication.getAuthorities());
            logger.info("createIssue request data - title: {}, department: {}, priority: {}, roomNumber: {}", 
                request.getTitle(), request.getDepartment(), request.getPriority(), request.getRoomNumber());
            
            User currentUser = (User) authentication.getPrincipal();
            logger.info("Creating issue for user: {} with role: {}", currentUser.getUsername(), currentUser.getRole());
            
            // Handle image upload if present
            String imagePath = null;
            if (request.getIncidentImage() != null && !request.getIncidentImage().isEmpty()) {
                logger.info("Image upload detected: {} (size: {} bytes)", 
                    request.getIncidentImage().getOriginalFilename(), 
                    request.getIncidentImage().getSize());
                
                try {
                    // Create uploads directory in the project root - use absolute path
                    String projectRoot = System.getProperty("user.dir");
                    String uploadDir = projectRoot + "/uploads/issues";
                    java.nio.file.Path uploadPath = java.nio.file.Paths.get(uploadDir);
                    if (!java.nio.file.Files.exists(uploadPath)) {
                        java.nio.file.Files.createDirectories(uploadPath);
                    }
                    
                    // Generate unique filename to avoid conflicts
                    String originalFilename = request.getIncidentImage().getOriginalFilename();
                    String fileExtension = "";
                    if (originalFilename != null && originalFilename.contains(".")) {
                        fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
                    }
                    String uniqueFilename = "incident-" + System.currentTimeMillis() + "-" + 
                                          (int)(Math.random() * 1000000) + fileExtension;
                    
                    // Save the file
                    java.nio.file.Path filePath = uploadPath.resolve(uniqueFilename);
                    request.getIncidentImage().transferTo(filePath.toFile());
                    
                    imagePath = "uploads/issues/" + uniqueFilename;
                    logger.info("Image saved successfully to: {}", imagePath);
                    
                } catch (Exception e) {
                    logger.error("Error saving image file: {}", e.getMessage(), e);
                    // Continue without image if save fails
                    imagePath = null;
                }
            } else {
                logger.info("No image uploaded - proceeding with text-only issue");
            }
            
            IssueDto newIssue = issueService.createIssue(
                request.getTitle(),
                request.getDescription(),
                request.getDepartment(),
                request.getPriority(),
                request.getRoomNumber(),
                currentUser.getId(),
                imagePath
            );
            
            logger.info("Issue created successfully with ID: {} (with image: {})", newIssue.getId(), imagePath != null);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Issue created successfully" + (imagePath != null ? " with image" : ""));
            response.put("issue", newIssue);
            response.put("issueId", newIssue.getId());
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            logger.error("Runtime error creating issue: {}", e.getMessage(), e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            logger.error("Unexpected error creating issue: {}", e.getMessage(), e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Update issue status
    @PatchMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateIssueStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String statusStr = request.get("status");
            if (statusStr == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Status is required");
                return ResponseEntity.badRequest().body(response);
            }
            
            IssueStatus status;
            try {
                status = IssueStatus.valueOf(statusStr.toUpperCase().replace("-", "_"));
            } catch (IllegalArgumentException e) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Invalid status");
                return ResponseEntity.badRequest().body(response);
            }
            
            issueService.updateIssueStatus(id, status);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Issue status updated successfully");
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.status(404).body(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Delete issue
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteIssue(@PathVariable Long id, Authentication authentication) {
        try {
            User currentUser = (User) authentication.getPrincipal();
            issueService.deleteIssue(id, currentUser);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Issue deleted successfully");
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", e.getMessage());
            
            if (e.getMessage().equals("Issue not found")) {
                return ResponseEntity.status(404).body(response);
            } else if (e.getMessage().equals("Access denied")) {
                return ResponseEntity.status(403).body(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Get issues by status
    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> getIssuesByStatus(@PathVariable String status) {
        try {
            IssueStatus issueStatus;
            try {
                issueStatus = IssueStatus.valueOf(status.toUpperCase().replace("-", "_"));
            } catch (IllegalArgumentException e) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Invalid status");
                return ResponseEntity.badRequest().body(response);
            }
            
            List<IssueDto> issues = issueService.getIssuesByStatus(issueStatus);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issues);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Get issues by department
    @GetMapping("/department/{department}")
    public ResponseEntity<Map<String, Object>> getIssuesByDepartment(@PathVariable String department) {
        try {
            List<IssueDto> issues = issueService.getIssuesByDepartment(department);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issues);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Get issues by priority
    @GetMapping("/priority/{priority}")
    public ResponseEntity<Map<String, Object>> getIssuesByPriority(@PathVariable String priority) {
        try {
            IssuePriority issuePriority;
            try {
                issuePriority = IssuePriority.valueOf(priority.toUpperCase());
            } catch (IllegalArgumentException e) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Invalid priority");
                return ResponseEntity.badRequest().body(response);
            }
            
            List<IssueDto> issues = issueService.getIssuesByPriority(issuePriority);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issues);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Search issues
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchIssues(@RequestParam String keyword) {
        try {
            List<IssueDto> issues = issueService.searchIssues(keyword);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", issues);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Internal server error");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Endpoint to serve/view issue images
    @GetMapping("/{issueId}/image")
    public ResponseEntity<Map<String, Object>> getIssueImage(@PathVariable Long issueId, Authentication authentication) {
        try {
            if (authentication == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Authentication required");
                return ResponseEntity.status(401).body(response);
            }
            
            User currentUser = (User) authentication.getPrincipal();
            Optional<IssueDto> issueOpt = issueService.getIssueById(issueId);
            
            if (!issueOpt.isPresent()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Issue not found");
                return ResponseEntity.notFound().build();
            }
            
            IssueDto issue = issueOpt.get();
            
            // Check if user has permission to view this issue
            boolean hasPermission = currentUser.getRole().name().equals("ADMIN") ||
                                   currentUser.getRole().name().equals("SUPPORT") ||
                                   currentUser.getRole().name().equals("MANAGER") ||
                                   issue.getUserId().equals(currentUser.getId());
            
            if (!hasPermission) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("error", "Unauthorized to view this issue");
                return ResponseEntity.status(403).body(response);
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("hasImage", issue.getImagePath() != null && !issue.getImagePath().isEmpty());
            response.put("imagePath", issue.getImagePath());
            response.put("issueTitle", issue.getTitle());
            
            if (issue.getImagePath() == null || issue.getImagePath().isEmpty()) {
                response.put("message", "No image attached to this issue");
            } else {
                // Point to the actual image file endpoint
                response.put("message", "Image available: " + issue.getImagePath());
                response.put("imageUrl", "/api/issues/" + issueId + "/image/file");
            }
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error retrieving issue image: {}", e.getMessage(), e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", "Failed to retrieve image");
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    // Endpoint to serve the actual image files
    @GetMapping("/{issueId}/image/file")
    public ResponseEntity<org.springframework.core.io.Resource> getIssueImageFile(@PathVariable Long issueId, Authentication authentication) {
        try {
            if (authentication == null) {
                return ResponseEntity.status(401).build();
            }
            
            User currentUser = (User) authentication.getPrincipal();
            Optional<IssueDto> issueOpt = issueService.getIssueById(issueId);
            
            if (!issueOpt.isPresent()) {
                return ResponseEntity.notFound().build();
            }
            
            IssueDto issue = issueOpt.get();
            
            // Check if user has permission to view this issue
            boolean hasPermission = currentUser.getRole().name().equals("ADMIN") ||
                                   currentUser.getRole().name().equals("SUPPORT") ||
                                   currentUser.getRole().name().equals("MANAGER") ||
                                   issue.getUserId().equals(currentUser.getId());
            
            if (!hasPermission) {
                return ResponseEntity.status(403).build();
            }
            
            if (issue.getImagePath() == null || issue.getImagePath().isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            // Load the image file - use absolute path from project root
            String projectRoot = System.getProperty("user.dir");
            java.nio.file.Path imagePath = java.nio.file.Paths.get(projectRoot, issue.getImagePath());
            if (!java.nio.file.Files.exists(imagePath)) {
                logger.warn("Image file not found: {}", imagePath);
                return ResponseEntity.notFound().build();
            }
            
            org.springframework.core.io.Resource resource = new org.springframework.core.io.FileSystemResource(imagePath);
            
            // Determine content type
            String contentType = "application/octet-stream";
            String filename = imagePath.getFileName().toString();
            if (filename.toLowerCase().endsWith(".jpg") || filename.toLowerCase().endsWith(".jpeg")) {
                contentType = "image/jpeg";
            } else if (filename.toLowerCase().endsWith(".png")) {
                contentType = "image/png";
            } else if (filename.toLowerCase().endsWith(".gif")) {
                contentType = "image/gif";
            } else if (filename.toLowerCase().endsWith(".webp")) {
                contentType = "image/webp";
            }
            
            return ResponseEntity.ok()
                    .header("Content-Type", contentType)
                    .header("Content-Disposition", "inline; filename=\"" + filename + "\"")
                    .body(resource);
                    
        } catch (Exception e) {
            logger.error("Error serving image file: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    // Inner class for request DTO
    public static class CreateIssueRequest {
        private String title;
        private String description;
        private String department;
        private IssuePriority priority;
        private String roomNumber;
        private MultipartFile incidentImage;
        
        // Getters and Setters
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        
        public IssuePriority getPriority() { return priority; }
        public void setPriority(IssuePriority priority) { this.priority = priority; }
        
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        
        public MultipartFile getIncidentImage() { return incidentImage; }
        public void setIncidentImage(MultipartFile incidentImage) { this.incidentImage = incidentImage; }
    }
}
