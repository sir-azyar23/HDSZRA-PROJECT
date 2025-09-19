import React, { useState, useEffect } from 'react';
// Kwa icon, tutatumia emoji kama hakuna icon library
import { usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import ZRALogo from '../components/ZRALogo';

const AdminUsers = () => {
  const { user, logout } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'staff', department: 'General' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState({ username: '', email: '', password: '', role: 'staff', department: 'General' });
  // State za kuonyesha/ficha password
  const [showPassword, setShowPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

  // Available departments
  const departments = [
    'Administration',
    'Customs', 
    'General',
    'IT Support',
    'Revenue Analysis',
    'Tax Services'
  ];

  // Load all users on component mount
  useEffect(() => {
    if (user && user.role?.toUpperCase() === 'ADMIN') {
      loadUsers();
    }
  }, [user]);

  const loadUsers = async () => {
    try {
      const response = await usersAPI.getAllUsers();
      if (response.success) {
        setUsers(response.users || []);
      }
    } catch (err) {
      console.error('Error loading users:', err);
      setError('Failed to load users');
    }
  };

  const clearMessages = () => {
    setError('');
    setMessage('');
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    clearMessages();
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
    clearMessages();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearMessages();
    
    try {
      const res = await usersAPI.createUser(form);
      if (res.success) {
        setMessage(`User ${form.username} created successfully!`);
        setForm({ username: '', email: '', password: '', role: 'staff', department: 'General' });
        setShowForm(false);
        loadUsers(); // Reload users list
      } else {
        setError(res.message || 'Failed to create user');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating user');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearMessages();
    
    try {
      const res = await usersAPI.updateUser(editingUser.id, editForm);
      if (res.success) {
        setMessage(`User ${editForm.username} updated successfully!`);
        setShowEditForm(false);
        setEditingUser(null);
        setEditForm({ username: '', email: '', password: '', role: 'staff', department: 'General' });
        loadUsers(); // Reload users list
      } else {
        setError(res.message || 'Failed to update user');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating user');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (userToEdit) => {
    setEditingUser(userToEdit);
    setEditForm({
      username: userToEdit.username,
      email: userToEdit.email,
      password: '', // Don't pre-fill password
      role: userToEdit.role,
      department: userToEdit.department || 'General'
    });
    setShowEditForm(true);
    setShowForm(false);
    clearMessages();
  };

  const handleDelete = async (userToDelete) => {
    if (userToDelete.id === user.id) {
      setError('Cannot delete your own account');
      return;
    }

    if (window.confirm(`Are you sure you want to delete user "${userToDelete.username}"? This action cannot be undone.`)) {
      setLoading(true);
      clearMessages();
      
      try {
        const res = await usersAPI.deleteUser(userToDelete.id);
        if (res.success) {
          setMessage(`User ${userToDelete.username} deleted successfully!`);
          loadUsers(); // Reload users list
        } else {
          setError(res.message || 'Failed to delete user');
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Error deleting user');
      } finally {
        setLoading(false);
      }
    }
  };

  const cancelEdit = () => {
    setShowEditForm(false);
    setEditingUser(null);
    setEditForm({ username: '', email: '', password: '', role: 'staff', department: 'General' });
    clearMessages();
  };

  const cancelCreate = () => {
    setShowForm(false);
    setForm({ username: '', email: '', password: '', role: 'staff', department: 'General' });
    clearMessages();
  };

  // Check if user is admin
  if (!user || user.role?.toUpperCase() !== 'ADMIN') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. Admins only.</div>
      </div>
    );
  }

  return (
    <div className="d-flex">
      <ZRALogo pageTitle="Admin Panel" />
      <div className="flex-fill">
        <Navbar user={user} onLogout={logout} />
        <div className="container-fluid p-4" style={{ paddingTop: '100px' }}>
          
          <div className="row mb-4">
          <div className="col">
            <h2 className="mb-0">User Management</h2>
            <p className="text-muted">Manage staff and support accounts</p>
          </div>
            <div className="col-auto">
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setShowForm(!showForm);
                  setShowEditForm(false);
                  clearMessages();
                }}
                disabled={loading}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Add New User
              </button>
            </div>
          </div>

          {message && (
            <div className="alert alert-success alert-dismissible" role="alert">
              <i className="bi bi-check-circle me-2"></i>
              {message}
              <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
            </div>
          )}

          {error && (
            <div className="alert alert-danger alert-dismissible" role="alert">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}

          {/* Create User Form */}
          {showForm && (
            <div className="row mb-4">
              <div className="col-12">
                <div className="card">
                  <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">
                      <i className="bi bi-person-plus me-2"></i>
                      Create New User
                    </h5>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleSubmit}>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Username *</label>
                          <input 
                            type="text" 
                            className="form-control" 
                            name="username" 
                            value={form.username} 
                            onChange={handleChange} 
                            required 
                            disabled={loading}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Email *</label>
                          <input 
                            type="email" 
                            className="form-control" 
                            name="email" 
                            value={form.email} 
                            onChange={handleChange} 
                            required 
                            disabled={loading}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Password *</label>
                          <div className="position-relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              className="form-control"
                              name="password"
                              value={form.password}
                              onChange={handleChange}
                              required
                              disabled={loading}
                              minLength="6"
                              style={{ paddingRight: '2.5rem' }}
                            />
                            <i
                              className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} position-absolute`}
                              style={{
                                color: '#6c757d',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                zIndex: 3
                              }}
                              onClick={() => setShowPassword((prev) => !prev)}
                              title={showPassword ? 'Hide password' : 'Show password'}
                            ></i>
                          </div>
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Role *</label>
                          <select 
                            className="form-select" 
                            name="role" 
                            value={form.role} 
                            onChange={handleChange} 
                            required
                            disabled={loading}
                          >
                            <option value="staff">Staff</option>
                            <option value="support">Support</option>
                          </select>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Department *</label>
                          <select 
                            className="form-select" 
                            name="department" 
                            value={form.department} 
                            onChange={handleChange} 
                            required
                            disabled={loading}
                          >
                            {departments.map(dept => (
                              <option key={dept} value={dept}>{dept}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Creating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-lg me-2"></i>
                              Create User
                            </>
                          )}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={cancelCreate} disabled={loading}>
                          <i className="bi bi-x-lg me-2"></i>
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Edit User Form */}
          {showEditForm && editingUser && (
            <div className="row mb-4">
              <div className="col-12">
                <div className="card">
                  <div className="card-header bg-warning text-dark">
                    <h5 className="mb-0">
                      <i className="bi bi-pencil-square me-2"></i>
                      Edit User: {editingUser.username}
                    </h5>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleEditSubmit}>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Username *</label>
                          <input 
                            type="text" 
                            className="form-control" 
                            name="username" 
                            value={editForm.username} 
                            onChange={handleEditChange} 
                            required 
                            disabled={loading}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Email *</label>
                          <input 
                            type="email" 
                            className="form-control" 
                            name="email" 
                            value={editForm.email} 
                            onChange={handleEditChange} 
                            required 
                            disabled={loading}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">New Password</label>
                          <div className="position-relative">
                            <input
                              type={showEditPassword ? "text" : "password"}
                              className="form-control"
                              name="password"
                              value={editForm.password}
                              onChange={handleEditChange}
                              disabled={loading}
                              placeholder="Leave blank to keep current password"
                              minLength="6"
                              style={{ paddingRight: '2.5rem' }}
                            />
                            <i
                              className={`bi ${showEditPassword ? 'bi-eye-slash' : 'bi-eye'} position-absolute`}
                              style={{
                                color: '#6c757d',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                zIndex: 3
                              }}
                              onClick={() => setShowEditPassword((prev) => !prev)}
                              title={showEditPassword ? 'Hide password' : 'Show password'}
                            ></i>
                          </div>
                          <div className="form-text">Leave blank to keep current password</div>
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Role *</label>
                          <select 
                            className="form-select" 
                            name="role" 
                            value={editForm.role} 
                            onChange={handleEditChange} 
                            required
                            disabled={loading}
                          >
                            <option value="staff">Staff</option>
                            <option value="support">Support</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Department *</label>
                          <select 
                            className="form-select" 
                            name="department" 
                            value={editForm.department} 
                            onChange={handleEditChange} 
                            required
                            disabled={loading}
                          >
                            {departments.map(dept => (
                              <option key={dept} value={dept}>{dept}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-warning" disabled={loading}>
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Updating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-lg me-2"></i>
                              Update User
                            </>
                          )}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={cancelEdit} disabled={loading}>
                          <i className="bi bi-x-lg me-2"></i>
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users List */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">
                    <i className="bi bi-people me-2"></i>
                    All Users ({users.length})
                  </h5>
                </div>
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-striped table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>ID</th>
                          <th>Username</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Department</th>
                          <th>Status</th>
                          <th>Join Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td>{u.id}</td>
                            <td>
                              <strong>{u.username}</strong>
                              {u.id === user.id && <span className="badge bg-info ms-2">You</span>}
                            </td>
                            <td>{u.email}</td>
                            <td>
                              <span className={`badge ${
                                u.role?.toUpperCase() === 'ADMIN' ? 'bg-danger' : 
                                u.role?.toUpperCase() === 'SUPPORT' ? 'bg-warning text-dark' : 
                                'bg-primary'
                              }`}>
                                {u.role?.toUpperCase()}
                              </span>
                            </td>
                            <td>
                              <span className="badge bg-secondary">
                                {u.department || 'General'}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${u.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                {u.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>{u.joinDate || new Date(u.createdAt).toLocaleDateString()}</td>
                            <td>
                              <div className="btn-group" role="group">
                                <button 
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEdit(u)}
                                  disabled={loading}
                                  title="Edit user"
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button 
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleDelete(u)}
                                  disabled={loading || u.id === user.id}
                                  title={u.id === user.id ? "Cannot delete yourself" : "Delete user"}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {users.length === 0 && (
                          <tr>
                            <td colSpan="7" className="text-center text-muted py-4">
                              <i className="bi bi-people fs-1 d-block mb-2"></i>
                              No users found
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

        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
