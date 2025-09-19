import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { issuesAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchIssues();
  }, [user]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      let issueResponse;
      
      // Fetch role-appropriate issues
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

  // Listen for new issues from the Issues page
  useEffect(() => {
    const handleIssueCreated = (event) => {
      fetchIssues(); // Refresh issues when new one is created
    };

    window.addEventListener('issueCreated', handleIssueCreated);
    
    return () => {
      window.removeEventListener('issueCreated', handleIssueCreated);
    };
  }, []);

  // Handle View button click - navigate to Issues page
  const handleViewIssue = (issueId) => {
    // Navigate to issues page with the specific issue ID as a URL parameter
    navigate(`/issues?highlight=${issueId}`);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading user...</span>
        </div>
      </div>
    );
  }

  // Role-based dashboard content
  let dashboardContent = null;
  
  if (user.role && user.role.toUpperCase() === 'ADMIN') {
    // Admin sees all issues from all departments
  const ictIssues = issues.filter(issue => issue.department === 'ICT' || issue.departmentAssigned === 'ICT' || issue.department === 'IT Support' || issue.departmentAssigned === 'IT Support');
    const hrIssues = issues.filter(issue => issue.department === 'HR' || issue.departmentAssigned === 'HR');
    const financeIssues = issues.filter(issue => issue.department === 'Finance' || issue.departmentAssigned === 'Finance');
    const generalIssues = issues.filter(issue => !issue.department && !issue.departmentAssigned);
    
    dashboardContent = (
      <>
        {/* Admin: All statistics, issues, and admin controls */}
        <div className="row mb-4">
          <div className="col">
            <h2 className="mb-0">Admin Dashboard</h2>
            <p className="text-muted">Welcome back, {user?.username || 'Admin'}! Monitor all department activities and system overview.</p>
          </div>
        </div>
        
        {/* Overall Statistics Cards */}
        <div className="row mb-4">
          <div className="col-md-3 mb-3">
            <div className="card bg-primary text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Total Incidents</h5>
                    <h2 className="mb-0">{issues.length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-clipboard-data fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-success text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Open Incidents</h5>
                    <h2 className="mb-0">{issues.filter(issue => issue.status === 'OPEN').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-exclamation-circle fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-warning text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">In Progress</h5>
                    <h2 className="mb-0">{issues.filter(issue => issue.status === 'In Progress').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-clock fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-info text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Closed</h5>
                    <h2 className="mb-0">{issues.filter(issue => issue.status === 'CLOSED').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-check-circle fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Department Statistics */}
        <div className="row mb-4">
          <div className="col-12">
            <h4 className="mb-3">Department Activity Overview</h4>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-secondary text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">ICT Department</h5>
                    <h2 className="mb-0">{ictIssues.length}</h2>
                    <small>Incidents assigned</small>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-laptop fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-dark text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">HR Department</h5>
                    <h2 className="mb-0">{hrIssues.length}</h2>
                    <small>Incidents assigned</small>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-people fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-success text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Finance Dept</h5>
                    <h2 className="mb-0">{financeIssues.length}</h2>
                    <small>Incidents assigned</small>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-calculator fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-warning text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">General Incidents</h5>
                    <h2 className="mb-0">{generalIssues.length}</h2>
                    <small>Unassigned</small>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-question-circle fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Controls */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Admin Controls</h5>
              </div>
              <div className="card-body">
                <a href="/admin-users" className="btn btn-primary me-2">
                  <i className="bi bi-people me-2"></i>
                  Manage Users
                </a>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-gear me-2"></i>
                  System Settings
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Issues Table */}
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">All Incidents</h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Department</th>
                        <th>Submitted By</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Resolved</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issues
                        .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
                        .slice(0, 15)
                        .map((issue, index) => (
                        <tr key={issue.id}>
                          <td>#{issue.id}</td>
                          <td>{issue.title || issue.requestType}</td>
                          <td>
                            <span className="badge bg-secondary">
                              {issue.department || issue.departmentAssigned || issue.departmentReporting || 'General'}
                            </span>
                          </td>
                          <td>
                            <small className="text-muted">
                              User ID: {issue.userId} ({issue.username})
                            </small>
                          </td>
                          <td>
                            <span className={`badge ${
                              issue.status === 'OPEN' ? 'bg-danger' : 
                              issue.status === 'IN_PROGRESS' ? 'bg-warning' :
                              issue.status === 'RESOLVED' ? 'bg-success' :
                              issue.status === 'CLOSED' ? 'bg-secondary' : 'bg-info'
                            }`}>
                              {issue.status}
                            </span>
                          </td>
                          <td>
                            <small className="text-muted">
                              {issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 
                               issue.date ? issue.date : 'N/A'}
                            </small>
                          </td>
                          <td>
                            <small className="text-muted">
                              {issue.resolvedAt ? new Date(issue.resolvedAt).toLocaleDateString() : 
                               (issue.status === 'RESOLVED' || issue.status === 'CLOSED') ? 'Recently' : '-'}
                            </small>
                          </td>
                          <td>
                            <button 
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleViewIssue(issue.id)}
                            >
                              <i className="bi bi-eye me-1"></i>
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  } else if (user.role && user.role.toUpperCase() === 'SUPPORT') {
    // Support users see issues assigned to their department
    const supportIssues = issues.filter(issue => 
      issue.departmentAssigned === user.department || issue.department === user.department
    );
    
    dashboardContent = (
      <>
        <div className="row mb-4">
          <div className="col">
            <h2 className="mb-0">Support Dashboard</h2>
            <p className="text-muted">Welcome, {user?.username || 'Support'}! Manage incidents assigned to {user.department}.</p>
          </div>
        </div>
        
        {/* Support Statistics */}
        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card bg-warning text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Assigned Issues</h5>
                    <h2 className="mb-0">{supportIssues.length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-clipboard-check fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card bg-success text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Open</h5>
                    <h2 className="mb-0">{supportIssues.filter(issue => issue.status === 'OPEN').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-exclamation-circle fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card bg-info text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">In Progress</h5>
                    <h2 className="mb-0">{supportIssues.filter(issue => issue.status?.toLowerCase() === 'in-progress' || issue.status?.toLowerCase() === 'in progress').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-clock fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Support Issues Table */}
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Recent Staff Requests</h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Submitted By</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Time Sent</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {supportIssues.slice(0, 5).map((issue) => (
                        <tr key={issue.id || issue.issueId}>
                          <td>{issue.id || issue.issueId}</td>
                          <td>{issue.title}</td>
                          <td>{issue.firstName} {issue.lastName}</td>
                          <td>
                            <span className={`badge ${
                              issue.priority === 'CRITICAL' ? 'bg-danger' :
                              issue.priority === 'HIGH' ? 'bg-warning' :
                              issue.priority === 'MEDIUM' ? 'bg-info' : 'bg-secondary'
                            }`}>
                              {issue.priority}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              issue.status === 'OPEN' ? 'bg-success' : 
                              issue.status === 'IN_PROGRESS' ? 'bg-warning' : 
                              'bg-info'
                            }`}>
                              {issue.status}
                            </span>
                          </td>
                          <td>
                            <small className="text-muted">
                              {issue.createdAt ? new Date(issue.createdAt).toLocaleString() : 'N/A'}
                            </small>
                            <br />
                            <small className="text-info">
                              {issue.createdAt ? 
                                `${Math.floor((new Date() - new Date(issue.createdAt)) / (1000 * 60 * 60 * 24))} days ago` : 
                                'Unknown'
                              }
                            </small>
                          </td>
                          <td>
                            <button 
                              className="btn btn-sm btn-primary"
                              onClick={() => handleViewIssue(issue.id || issue.issueId)}
                            >
                              <i className="bi bi-eye me-1"></i>
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                      {supportIssues.length === 0 && (
                        <tr>
                          <td colSpan="7" className="text-center text-muted">
                            No incidents assigned to {user.department} department.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  } else if (user.role.toUpperCase() === 'STAFF') {
    // Staff users see only their own submitted issues
    const staffIssues = issues.filter(issue => issue.userId === user.id);
    
    dashboardContent = (
      <>
        <div className="row mb-4">
          <div className="col">
            <h2 className="mb-0">Staff Dashboard</h2>
            <p className="text-muted">Welcome, {user?.username || 'Staff'}! Create and track your incidents.</p>
          </div>
        </div>
        
        {/* Staff Statistics */}
        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card bg-primary text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">My Incidents</h5>
                    <h2 className="mb-0">{staffIssues.length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-person-check fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card bg-success text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Open</h5>
                    <h2 className="mb-0">{staffIssues.filter(issue => issue.status === 'OPEN').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-exclamation-circle fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card bg-info text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="card-title">Resolved</h5>
                    <h2 className="mb-0">{staffIssues.filter(issue => issue.status?.toLowerCase() === 'resolved' || issue.status?.toLowerCase() === 'closed').length}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-check-circle fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Quick Actions</h5>
              </div>
              <div className="card-body">
                <a href="/issues" className="btn btn-primary me-2">
                  <i className="bi bi-plus-circle me-2"></i>
                  Create New Incident
                </a>
                <a href="/issues" className="btn btn-outline-secondary">
                  <i className="bi bi-eye me-2"></i>
                  View All My Incidents
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Staff Issues Table */}
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">My Recent Incidents</h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Department</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issues.slice(0, 5).map((issue) => (
                        <tr key={issue.id || issue.issueId}>
                          <td>{issue.id || issue.issueId}</td>
                          <td>{issue.title}</td>
                          <td>{issue.department || issue.departmentAssigned}</td>
                          <td>
                            <span className={`badge ${
                              issue.priority === 'CRITICAL' ? 'bg-danger' :
                              issue.priority === 'HIGH' ? 'bg-warning' :
                              issue.priority === 'MEDIUM' ? 'bg-info' : 'bg-secondary'
                            }`}>
                              {issue.priority}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              issue.status === 'OPEN' ? 'bg-success' : 
                              issue.status === 'IN_PROGRESS' ? 'bg-warning' : 
                              'bg-info'
                            }`}>
                              {issue.status}
                            </span>
                          </td>
                          <td>{new Date(issue.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                      {issues.length === 0 && (
                        <tr>
                          <td colSpan="6" className="text-center text-muted">
                            No incidents found. <a href="/issues">Create your first incident</a>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-fill">
        <Navbar user={user} onLogout={logout} />
        <div className="container-fluid p-4" style={{ paddingTop: '100px' }}>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {dashboardContent}
          {/* Debug Info */}
          <div className="mt-4">
            <div className="alert alert-info">
              <strong>System Status:</strong> Dashboard loaded successfully! ✅
              <br />
              <strong>User Role:</strong> {user.role}
              <br />
              <strong>Backend:</strong> Connected ✅
              <br />
              <strong>Incidents Loaded:</strong> {issues.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
