package com.zra.backend.repository;

import com.zra.backend.entity.Issue;
import com.zra.backend.entity.IssueStatus;
import com.zra.backend.entity.IssuePriority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {
    
    List<Issue> findByUserId(Long userId);
    
    List<Issue> findByStatus(IssueStatus status);
    
    List<Issue> findByPriority(IssuePriority priority);
    
    List<Issue> findByDepartment(String department);
    
    List<Issue> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    List<Issue> findByStatusOrderByCreatedAtDesc(IssueStatus status);
    
    List<Issue> findByDepartmentOrderByCreatedAtDesc(String department);
    
    @Query("SELECT i FROM Issue i WHERE i.user.id = :userId AND i.status = :status")
    List<Issue> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") IssueStatus status);
    
    @Query("SELECT i FROM Issue i WHERE i.department = :department AND i.status = :status")
    List<Issue> findByDepartmentAndStatus(@Param("department") String department, @Param("status") IssueStatus status);
    
    @Query("SELECT i FROM Issue i WHERE i.priority = :priority AND i.status IN :statuses")
    List<Issue> findByPriorityAndStatusIn(@Param("priority") IssuePriority priority, @Param("statuses") List<IssueStatus> statuses);
    
    @Query("SELECT i FROM Issue i WHERE " +
           "(LOWER(i.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(i.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Issue> searchIssues(@Param("keyword") String keyword);
    
    @Query("SELECT i FROM Issue i WHERE i.createdAt BETWEEN :startDate AND :endDate")
    List<Issue> findIssuesCreatedBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(i) FROM Issue i WHERE i.status = :status")
    Long countByStatus(@Param("status") IssueStatus status);
    
    @Query("SELECT COUNT(i) FROM Issue i WHERE i.department = :department")
    Long countByDepartment(@Param("department") String department);
    
    @Query("SELECT COUNT(i) FROM Issue i WHERE i.user.id = :userId")
    Long countByUserId(@Param("userId") Long userId);
}
