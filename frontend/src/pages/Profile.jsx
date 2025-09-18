import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import Navbar from '../components/Navbar';
import ZRALogo from '../components/ZRALogo';

const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  // Edit profile form state
  const [editForm, setEditForm] = useState({
    email: user?.email || '',
    phone: user?.phone || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || ''
  });
  
  // Change password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const clearMessages = () => {
    setMessage('');
    setError('');
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
    clearMessages();
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    clearMessages();
  };

  const handleEditProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearMessages();

    try {
      const response = await usersAPI.updateProfile(editForm);
      if (response.success) {
        setMessage('Profile updated successfully!');
        setShowEditForm(false);
        // Update user context with new data
        updateUser({ ...user, ...editForm });
      } else {
        setError(response.message || 'Failed to update profile');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearMessages();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setError('New password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await usersAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      
      if (response.success) {
        setMessage('Password changed successfully!');
        setShowPasswordForm(false);
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        setError(response.message || 'Failed to change password');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error changing password');
    } finally {
      setLoading(false);
    }
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // For now, we'll show a message. In a full implementation, 
      // you'd upload the file to a server
      setMessage('Picture upload functionality will be implemented with file server');
    }
  };

  return (
    <div className="d-flex">
      <ZRALogo pageTitle="Profile" />
      <div className="flex-fill">
        <Navbar user={user} onLogout={logout} />
        <div className="container-fluid p-4" style={{ paddingTop: '100px' }}>
          {/* Success/Error Messages */}
          {message && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              {message}
                <button type="button" className="btn-close" onClick={clearMessages}></button>
            </div>
          )}
          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {error}
              <button type="button" className="btn-close" onClick={clearMessages}></button>
            </div>
          )}
          
          <div className="row mb-4">
            <div className="col">
              <h2 className="mb-0">Profile</h2>
              <p className="text-muted">View and update your profile details</p>
            </div>
          </div>
          
          <div className="row">
            <div className="col-lg-8">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">User Information</h5>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <div className="col-sm-3">
                      <strong>Username:</strong>
                    </div>
                    <div className="col-sm-9">
                      {user?.username}
                    </div>
                  </div>
                  
                  <div className="row mb-3">
                    <div className="col-sm-3">
                      <strong>Email:</strong>
                    </div>
                    <div className="col-sm-9">
                      {user?.email}
                    </div>
                  </div>
                  
                  <div className="row mb-3">
                    <div className="col-sm-3">
                      <strong>Role:</strong>
                    </div>
                    <div className="col-sm-9">
                      <span className="badge bg-primary">{user?.role}</span>
                    </div>
                  </div>
                  
                  <div className="row mb-3">
                    <div className="col-sm-3">
                      <strong>Department:</strong>
                    </div>
                    <div className="col-sm-9">
                      {user?.department || 'Not specified'}
                    </div>
                  </div>
                  
                  <div className="row mb-3">
                    <div className="col-sm-3">
                      <strong>Phone:</strong>
                    </div>
                    <div className="col-sm-9">
                      {user?.phone || 'Not specified'}
                    </div>
                  </div>
                  
                  <div className="d-flex gap-2">
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        setShowEditForm(!showEditForm);
                        setShowPasswordForm(false);
                        clearMessages();
                      }}
                    >
                      <i className="bi bi-pencil me-1"></i>
                      {showEditForm ? 'Cancel Edit' : 'Edit Profile'}
                    </button>
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setShowPasswordForm(!showPasswordForm);
                        setShowEditForm(false);
                        clearMessages();
                      }}
                    >
                      <i className="bi bi-key me-1"></i>
                      {showPasswordForm ? 'Cancel' : 'Change Password'}
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Edit Profile Form */}
              {showEditForm && (
                <div className="card mt-4">
                  <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">Edit Profile</h5>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleEditProfile}>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">First Name</label>
                          <input
                            type="text"
                            className="form-control"
                            name="firstName"
                            value={editForm.firstName}
                            onChange={handleEditChange}
                            placeholder="Enter first name"
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Last Name</label>
                          <input
                            type="text"
                            className="form-control"
                            name="lastName"
                            value={editForm.lastName}
                            onChange={handleEditChange}
                            placeholder="Enter last name"
                          />
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Email *</label>
                          <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={editForm.email}
                            onChange={handleEditChange}
                            required
                            placeholder="Enter email address"
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Phone</label>
                          <input
                            type="tel"
                            className="form-control"
                            name="phone"
                            value={editForm.phone}
                            onChange={handleEditChange}
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Updating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-lg me-2"></i>
                              Save Changes
                            </>
                          )}
                        </button>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          onClick={() => setShowEditForm(false)}
                          disabled={loading}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
              
              {/* Change Password Form */}
              {showPasswordForm && (
                <div className="card mt-4">
                  <div className="card-header bg-warning text-dark">
                    <h5 className="mb-0">Change Password</h5>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleChangePassword}>
                      <div className="mb-3">
                        <label className="form-label">Current Password *</label>
                        <input
                          type="password"
                          className="form-control"
                          name="currentPassword"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordChange}
                          required
                          placeholder="Enter current password"
                        />
                      </div>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">New Password *</label>
                          <input
                            type="password"
                            className="form-control"
                            name="newPassword"
                            value={passwordForm.newPassword}
                            onChange={handlePasswordChange}
                            required
                            minLength="6"
                            placeholder="Enter new password"
                          />
                          <div className="form-text">Must be at least 6 characters</div>
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Confirm New Password *</label>
                          <input
                            type="password"
                            className="form-control"
                            name="confirmPassword"
                            value={passwordForm.confirmPassword}
                            onChange={handlePasswordChange}
                            required
                            minLength="6"
                            placeholder="Confirm new password"
                          />
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-warning" disabled={loading}>
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Changing...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-shield-check me-2"></i>
                              Change Password
                            </>
                          )}
                        </button>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          onClick={() => setShowPasswordForm(false)}
                          disabled={loading}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
            
            <div className="col-lg-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">Profile Picture</h5>
                </div>
                <div className="card-body text-center">
                  <div className="mb-3">
                    {user?.avatar ? (
                      <img 
                        src={user.avatar} 
                        alt={user.username}
                        className="rounded-circle"
                        style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div 
                        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto"
                        style={{ width: '120px', height: '120px', fontSize: '2rem' }}
                      >
                        {user?.username?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    id="profilePicture"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handlePictureChange}
                  />
                  <button 
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => document.getElementById('profilePicture').click()}
                  >
                    <i className="bi bi-camera me-1"></i>Change Picture
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
