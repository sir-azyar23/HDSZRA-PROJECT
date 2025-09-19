import React, { useState } from 'react';
import { issuesAPI } from '../services/api';
import ImageViewModal from './ImageViewModal';

const IssueCard = ({ issue, onUpdate, onDelete, currentUser, isHighlighted = false }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  // Debug: Log issue data to console (imagePath removed for security)
  console.log('IssueCard rendered with issue:', {
    id: issue.id || issue.issueId,
    title: issue.title,
    hasImage: !!issue.imagePath,
    userId: issue.userId,
    currentUserRole: currentUser?.role,
    currentUserId: currentUser?.id
  });

  const getStatusBadgeClass = (status) => {
    const statusUpper = status?.toUpperCase();
    switch (statusUpper) {
      case 'OPEN': return 'bg-warning';
      case 'IN_PROGRESS': return 'bg-info';
      case 'RESOLVED': return 'bg-success';
      case 'CLOSED': return 'bg-secondary';
      default: return 'bg-secondary';
    }
  };

  const getPriorityBadgeClass = (priority) => {
    const priorityLower = priority?.toLowerCase();
    switch (priorityLower) {
      case 'critical': return 'bg-danger';
      case 'high': return 'bg-danger';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-secondary';
      default: return 'bg-secondary';
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      setIsUpdating(true);
      const issueId = issue.id || issue.issueId;
      await onUpdate(issueId, { status: newStatus });
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = () => {
    const issueId = issue.id || issue.issueId;
    if (window.confirm('Are you sure you want to delete this issue?')) {
      onDelete(issueId);
    }
  };

  const handleViewImage = async () => {
    setShowImageModal(true);
  };

  const canEdit = currentUser?.role?.toUpperCase() === 'ADMIN' || 
                 currentUser?.role?.toUpperCase() === 'MANAGER' || 
                 currentUser?.role?.toUpperCase() === 'SUPPORT' || 
                 issue.userId === currentUser?.id;

  const canDelete = currentUser?.role?.toUpperCase() === 'ADMIN' || 
                   issue.userId === currentUser?.id;

  return (
    <div className={`card mb-3 shadow-sm h-100 ${isHighlighted ? 'border-warning bg-light' : ''}`}>
      <div className="card-body d-flex flex-column">
        <div className="mb-2">
          <h5 className="card-title">{issue.title}</h5>
          <h6 className="card-subtitle text-muted">
            {issue.category} | Issue #{issue.id || issue.issueId}
            {issue.issueType && (
              <span className="badge bg-light text-dark ms-2">{issue.issueType}</span>
            )}
          </h6>
          {(issue.roomNumber || issue.location) && (
            <div className="mt-1">
              <small className="text-info">
                <i className="bi bi-geo-alt-fill me-1"></i>
                {issue.roomNumber && `Room: ${issue.roomNumber}`}
                {issue.roomNumber && issue.location && ' | '}
                {issue.location && `Location: ${issue.location}`}
              </small>
            </div>
          )}
        </div>
        
        <p className="card-text flex-grow-1">
          {issue.description?.length > 150 
            ? `${issue.description.substring(0, 150)}...` 
            : issue.description
          }
        </p>
        
        <div className="mb-2">
          <div className="d-flex gap-2 mb-2">
            <span className={`badge ${getStatusBadgeClass(issue.status)}`}>
              {issue.status?.toUpperCase()}
            </span>
            <span className={`badge ${getPriorityBadgeClass(issue.priority)}`}>
              {issue.priority?.toUpperCase()} PRIORITY
            </span>
          </div>
          
          <small className="text-muted d-block">
            Created: {new Date(issue.createdAt).toLocaleDateString()}
          </small>
          
          {(issue.status === 'RESOLVED' || issue.status === 'CLOSED') && issue.resolvedAt && (
            <small className="text-success d-block">
              Resolved: {new Date(issue.resolvedAt).toLocaleDateString()}
            </small>
          )}
          
          {issue.userId && (
            <small className="text-muted d-block">
              User ID: {issue.userId}
            </small>
          )}
          
          {currentUser?.role?.toUpperCase() === 'ADMIN' && issue.department && (
            <small className="text-info d-block">
              Department: {issue.department || issue.departmentAssigned}
            </small>
          )}
        </div>
        
        {/* Status Update Buttons for Admins, Managers, and Support */}
        {(currentUser?.role?.toUpperCase() === 'ADMIN' || 
          currentUser?.role?.toUpperCase() === 'MANAGER' || 
          currentUser?.role?.toUpperCase() === 'SUPPORT') && (
          <div className="mb-2">
            <div className="btn-group w-100" role="group" aria-label="Status updates">
              {issue.status !== 'OPEN' && (
                <button 
                  className="btn btn-sm btn-outline-warning"
                  onClick={() => handleStatusChange('OPEN')}
                  disabled={isUpdating}
                >
                  Open
                </button>
              )}
              {issue.status !== 'IN_PROGRESS' && (
                <button 
                  className="btn btn-sm btn-outline-info"
                  onClick={() => handleStatusChange('IN_PROGRESS')}
                  disabled={isUpdating}
                >
                  In Progress
                </button>
              )}
              {issue.status !== 'RESOLVED' && (
                <button 
                  className="btn btn-sm btn-outline-success"
                  onClick={() => handleStatusChange('RESOLVED')}
                  disabled={isUpdating}
                >
                  Resolved
                </button>
              )}
              {issue.status !== 'CLOSED' && (
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => handleStatusChange('CLOSED')}
                  disabled={isUpdating}
                >
                  Closed
                </button>
              )}
            </div>
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="mt-auto">
          {/* View Image Button - Show for support users even if no image */}
          {(currentUser?.role?.toUpperCase() === 'ADMIN' || 
            currentUser?.role?.toUpperCase() === 'SUPPORT' || 
            currentUser?.role?.toUpperCase() === 'MANAGER' || 
            issue.userId === currentUser?.id) && (
            <div className="mb-2">
              <button 
                className="btn btn-sm btn-info w-100"
                onClick={() => handleViewImage()}
                disabled={isUpdating}
                title={issue.imagePath ? "View attached image" : "Check if image was attached"}
              >
                <i className="bi bi-image me-1"></i>
                {issue.imagePath ? 'View Image' : 'View Image'}
              </button>
            </div>
          )}
          
          {/* Debug info - removed imagePath for security */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mb-2">
              <small className="text-muted">
                Debug: hasImage = {!!issue.imagePath} | 
                Role: {currentUser?.role} | 
                UserID: {currentUser?.id} | 
                IssueUserID: {issue.userId}
              </small>
            </div>
          )}
          
          <div className="d-flex gap-2">
            {canEdit && (
              <button 
                className="btn btn-sm btn-outline-primary flex-fill"
                onClick={() => console.log('Edit functionality to be implemented')}
                disabled={isUpdating}
              >
                <i className="bi bi-pencil me-1"></i>Edit
              </button>
            )}
            {canDelete && (
              <button 
                className="btn btn-sm btn-outline-danger"
                onClick={handleDelete}
                disabled={isUpdating}
              >
                <i className="bi bi-trash me-1"></i>Delete
              </button>
            )}
          </div>
        </div>
        
        {isUpdating && (
          <div className="position-absolute top-50 start-50 translate-middle">
            <div className="spinner-border spinner-border-sm text-primary" role="status">
              <span className="visually-hidden">Updating...</span>
            </div>
          </div>
        )}
      </div>
      
      {/* Image View Modal */}
      <ImageViewModal 
        show={showImageModal}
        onHide={() => setShowImageModal(false)}
        issueId={issue.id || issue.issueId}
        issueTitle={issue.title}
      />
    </div>
  );
};

export default IssueCard;
