import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { issuesAPI } from '../services/api';
import Navbar from '../components/Navbar';
import ZRALogo from '../components/ZRALogo';
import IssueCard from '../components/IssueCard';
import SimpleFormModal from '../components/SimpleFormModal';

const Issues = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [highlightedIssueId, setHighlightedIssueId] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    fetchIssues();
  }, []);

  // Auto-refresh issues every 30 seconds for real-time updates
  useEffect(() => {
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        fetchIssues();
      }, 30000); // Refresh every 30 seconds
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [autoRefresh]);

  // Listen for issue status updates from other users
  useEffect(() => {
    const handleIssueUpdated = (event) => {
      const { issueId, newStatus, updatedBy } = event.detail;
      
      // Update the local issue state immediately
      setIssues(prevIssues => 
        prevIssues.map(issue => 
          (issue.id === issueId || issue.issueId === issueId) 
            ? { ...issue, status: newStatus, updatedAt: new Date().toISOString() }
            : issue
        )
      );
      
      // Show notification for staff users when their issue is updated by support
      if (user?.role?.toUpperCase() === 'STAFF' && updatedBy !== user.id) {
        setSuccessMessage(`Your issue has been updated to: ${newStatus}`);
        setTimeout(() => setSuccessMessage(''), 5000);
        
        // Highlight the updated issue
        setHighlightedIssueId(issueId);
        setTimeout(() => setHighlightedIssueId(null), 3000);
      }
    };

    window.addEventListener('issueStatusUpdated', handleIssueUpdated);
    
    return () => {
      window.removeEventListener('issueStatusUpdated', handleIssueUpdated);
    };
  }, [user]);

  // Check for highlight parameter in URL
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const highlightId = searchParams.get('highlight');
    if (highlightId) {
      setHighlightedIssueId(parseInt(highlightId));
      // Clear highlight after 5 seconds
      setTimeout(() => {
        setHighlightedIssueId(null);
      }, 5000);
    }
  }, [location.search]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      let issueResponse;
      
      // All roles use the same endpoint now since backend handles filtering
      issueResponse = await issuesAPI.getAllIssues();
      
      // Handle both direct array response and object with data property
      const issueData = Array.isArray(issueResponse) ? issueResponse : 
                       (issueResponse.data || issueResponse.success ? issueResponse.data : []);
      
      setIssues(issueData);
    } catch (error) {
      console.error('Error fetching issues:', error);
      setError('Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

    const handleCreateIssue = async (issueData) => {
    try {
      console.log('Creating issue with data:', issueData);
      setError(''); // Clear any previous errors
      
      const response = await issuesAPI.createIssue({
        title: issueData.title,
        description: issueData.description,
        department: issueData.department,
        priority: issueData.priority,
        roomNumber: issueData.roomNumber,
        incidentImage: issueData.incidentImage,
        status: 'OPEN'
      });
      
      console.log('Issue creation response:', response);
      
      if (response.success) {
        // Refresh the issues list
        await fetchIssues();
        
        // Show success message
        setSuccessMessage(`Issue "${issueData.title}" has been submitted successfully!`);
        setTimeout(() => setSuccessMessage(''), 5000); // Clear after 5 seconds
        
        // Emit event for dashboard to catch and refresh recent issues
        window.dispatchEvent(new CustomEvent('issueCreated', { 
          detail: { 
            issue: response.issue,
            message: `Issue "${issueData.title}" has been submitted successfully!`
          }
        }));
        
        setShowModal(false);
      } else {
        throw new Error(response.message || 'Failed to create issue');
      }
    } catch (error) {
      console.error('Error creating issue:', error);
      setError(error.message || 'Failed to create issue. Please try again.');
      throw error; // Re-throw so the modal can handle it
    }
  };

  const handleUpdateIssue = async (issueId, updatedData) => {
    try {
      const response = await issuesAPI.updateIssue(issueId, updatedData);
      
      // Emit event for real-time updates to other users
      window.dispatchEvent(new CustomEvent('issueStatusUpdated', {
        detail: {
          issueId: issueId,
          newStatus: updatedData.status,
          updatedBy: user?.id,
          updatedByName: user?.firstName + ' ' + user?.lastName
        }
      }));
      
      fetchIssues(); // Refresh issues list
      
      // Show success message for support users
      if (user?.role?.toUpperCase() === 'SUPPORT') {
        setSuccessMessage(`Issue status updated to: ${updatedData.status}`);
        setTimeout(() => setSuccessMessage(''), 3000);
      }
      
    } catch (error) {
      console.error('Error updating issue:', error);
      setError('Failed to update issue');
    }
  };

  const handleDeleteIssue = async (issueId) => {
    try {
      await issuesAPI.deleteIssue(issueId);
      fetchIssues(); // Refresh issues list
    } catch (error) {
      console.error('Error deleting issue:', error);
      setError('Failed to delete issue');
    }
  };

  // Filter issues based on status and search
  const filteredIssues = issues.filter(issue => {
    // Convert filter value to match backend status format
    let statusFilter = filter;
    if (filter === 'in-progress') statusFilter = 'IN_PROGRESS';
    if (filter === 'open') statusFilter = 'OPEN';
    if (filter === 'resolved') statusFilter = 'RESOLVED';
    if (filter === 'closed') statusFilter = 'CLOSED';
    
    const matchesFilter = filter === 'all' || issue.status === statusFilter;
    const matchesSearch = search === '' || 
      issue.title.toLowerCase().includes(search.toLowerCase()) ||
      issue.description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          .highlighted-issue {
            animation: pulse-highlight 2s ease-in-out;
          }
          
          @keyframes pulse-highlight {
            0% { 
              background-color: transparent; 
              transform: scale(1);
            }
            50% { 
              background-color: rgba(0, 123, 255, 0.1); 
              transform: scale(1.02);
            }
            100% { 
              background-color: transparent; 
              transform: scale(1);
            }
          }
        `}
      </style>
      <div className="d-flex">
      <ZRALogo pageTitle="Issues" />
      <div className="flex-fill">
        <Navbar user={user} onLogout={logout} />
        <div className="container-fluid p-4" style={{ paddingTop: '100px' }}>
          <div className="row mb-4">
            <div className="col">
              <h2 className="mb-0">
                {user?.role?.toUpperCase() === 'SUPPORT' ? 'Department Incidents' : 
                 user?.role?.toUpperCase() === 'STAFF' ? 'My Incidents' : 
                 user?.role?.toUpperCase() === 'ADMIN' ? 'All System Incidents' : 'Incidents'}
              </h2>
              <p className="text-muted">
                {user?.role?.toUpperCase() === 'SUPPORT' 
                  ? 'View and manage incidents assigned to your department. Track staff requests and provide timely resolution with status updates.'
                  : user?.role?.toUpperCase() === 'STAFF'
                  ? 'Submit new incidents and track the status of your requests. Our support team will provide updates on resolution progress.'
                  : user?.role?.toUpperCase() === 'ADMIN'
                  ? 'Monitor all system activities and department incidents. View comprehensive reports of staff submissions, department assignments, and resolution timelines across all departments.'
                  : 'Submit and track your technical support requests with our comprehensive help desk system. Our team provides prioritized assistance across all departments with real-time status updates and professional resolution tracking.'
                }
              </p>
            </div>
            <div className="col-auto">
              {(user?.role?.toUpperCase() === 'STAFF') && (
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setError(''); // Clear any errors
                    setSuccessMessage(''); // Clear any success messages
                    setShowModal(true);
                  }}
                >
                  <i className="bi bi-plus-lg me-1"></i>Report your Incidents
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}

          {successMessage && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              <i className="bi bi-check-circle-fill me-2"></i>
              {successMessage}
              <button type="button" className="btn-close" onClick={() => setSuccessMessage('')}></button>
            </div>
          )}

          {/* Filters and Search */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search incidents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6">
              <select
                className="form-select"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Incidents</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Issues List */}
          <div className="row">
            {filteredIssues.length === 0 ? (
              <div className="col-12">
                <div className="text-center py-5">
                  <i className="bi bi-ticket-perforated" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
                  <h4 className="text-muted mt-3">No Incidents found</h4>
                  <p className="text-muted">
                    {search || filter !== 'all' 
                      ? 'Try adjusting your search or filter criteria.' 
                      : 'Create your first issue to get started.'
                    }
                  </p>
                </div>
              </div>
            ) : (
              filteredIssues.map((issue) => (
                <div key={issue.issueId} className={`col-md-6 col-lg-4 mb-3 ${
                  highlightedIssueId === (issue.id || issue.issueId) ? 'highlighted-issue' : ''
                }`}>
                  <IssueCard 
                    issue={issue} 
                    onUpdate={handleUpdateIssue}
                    onDelete={handleDeleteIssue}
                    currentUser={user}
                    isHighlighted={highlightedIssueId === (issue.id || issue.issueId)}
                  />
                </div>
              ))
            )}
          </div>
        </div>

      {/* Create Issue Modal */}
      <SimpleFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
  title="Report Your Incidents"
        onSubmit={handleCreateIssue}
      />
      </div>
    </div>
    </>
  );
};

export default Issues;
