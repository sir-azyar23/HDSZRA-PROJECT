package com.zra.backend.controller;

import com.zra.backend.dto.IssueDto;
import com.zra.backend.entity.User;
import com.zra.backend.entity.IssueStatus;
import com.zra.backend.entity.IssuePriority;
import com.zra.backend.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/issues")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class IssueController {
    
    @Autowired
    private IssueService issueService;
    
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
    
    // Create new issue
    @PostMapping
    public ResponseEntity<Map<String, Object>> createIssue(@Valid @RequestBody CreateIssueRequest request, Authentication authentication) {
        try {
            User currentUser = (User) authentication.getPrincipal();
            
            IssueDto newIssue = issueService.createIssue(
                request.getTitle(),
                request.getDescription(),
                request.getDepartment(),
                request.getPriority(),
                request.getRoomNumber(),
                currentUser.getId()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Issue created successfully");
            response.put("issue", newIssue);
            response.put("issueId", newIssue.getId());
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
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
            
            IssueDto updatedIssue = issueService.updateIssueStatus(id, status);
            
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
    
    // Inner class for request DTO
    public static class CreateIssueRequest {
        private String title;
        private String description;
        private String department;
        private IssuePriority priority;
        private String roomNumber;
        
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
    }
}
