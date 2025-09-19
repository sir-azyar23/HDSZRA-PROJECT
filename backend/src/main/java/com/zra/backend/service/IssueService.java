package com.zra.backend.service;

import com.zra.backend.dto.IssueDto;
import com.zra.backend.entity.Issue;
import com.zra.backend.entity.IssueStatus;
import com.zra.backend.entity.IssuePriority;
import com.zra.backend.entity.User;
import com.zra.backend.entity.UserRole;
import com.zra.backend.repository.IssueRepository;
import com.zra.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class IssueService {
    
    @Autowired
    private IssueRepository issueRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public List<IssueDto> getAllIssues(User currentUser) {
        List<Issue> issues;
        
        if (currentUser.getRole() == UserRole.ADMIN) {
            // Admin can see all issues
            issues = issueRepository.findAll();
        } else if (currentUser.getRole() == UserRole.SUPPORT) {
            // Support users see issues in their department
            issues = issueRepository.findByDepartment(currentUser.getDepartment());
        } else {
            // Staff users see only their own issues
            issues = issueRepository.findByUserId(currentUser.getId());
        }
        
        return issues.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public Optional<IssueDto> getIssueById(Long id) {
        return issueRepository.findById(id)
                .map(this::convertToDto);
    }
    
    public List<IssueDto> getIssuesByUserId(Long userId) {
        return issueRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public IssueDto createIssue(String title, String description, String department, 
                               IssuePriority priority, String roomNumber, Long userId, String imagePath) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Issue issue = new Issue();
        issue.setUser(user);
        issue.setTitle(title);
        issue.setDescription(description);
        issue.setDepartment(department);
        issue.setPriority(priority);
        issue.setRoomNumber(roomNumber);
        issue.setStatus(IssueStatus.OPEN);
        issue.setCategory("Technical");
        issue.setImagePath(imagePath);
        
        Issue savedIssue = issueRepository.save(issue);
        return convertToDto(savedIssue);
    }
    
    public IssueDto updateIssueStatus(Long id, IssueStatus status) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));
        
        issue.setStatus(status);
        Issue savedIssue = issueRepository.save(issue);
        return convertToDto(savedIssue);
    }
    
    public void deleteIssue(Long id, User currentUser) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));
        
        // Only admin or issue owner can delete
        if (currentUser.getRole() != UserRole.ADMIN && 
            !issue.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Access denied");
        }
        
        issueRepository.deleteById(id);
    }
    
    public List<IssueDto> getIssuesByStatus(IssueStatus status) {
        return issueRepository.findByStatusOrderByCreatedAtDesc(status).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<IssueDto> getIssuesByDepartment(String department) {
        return issueRepository.findByDepartmentOrderByCreatedAtDesc(department).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<IssueDto> getIssuesByPriority(IssuePriority priority) {
        return issueRepository.findByPriority(priority).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<IssueDto> searchIssues(String keyword) {
        return issueRepository.searchIssues(keyword).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    private IssueDto convertToDto(Issue issue) {
        IssueDto dto = new IssueDto();
        dto.setId(issue.getId());
        dto.setTitle(issue.getTitle());
        dto.setDescription(issue.getDescription());
        dto.setDepartment(issue.getDepartment());
        dto.setPriority(issue.getPriority());
        dto.setRoomNumber(issue.getRoomNumber());
        dto.setStatus(issue.getStatus());
        dto.setCategory(issue.getCategory());
        dto.setImagePath(issue.getImagePath());
        dto.setUserId(issue.getUser().getId());
        dto.setUsername(issue.getUser().getUsername());
        dto.setUserDepartment(issue.getUser().getDepartment());
        dto.setCreatedAt(issue.getCreatedAt());
        dto.setUpdatedAt(issue.getUpdatedAt());
        return dto;
    }
}
