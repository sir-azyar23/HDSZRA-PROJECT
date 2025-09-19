import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './NavbarStyles.css';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getRoleColor = (role) => {
    const upperRole = role?.toUpperCase();
    switch(upperRole) {
      case 'ADMIN': return 'bg-danger';
      case 'MANAGER': return 'bg-primary';
      case 'SUPPORT': return 'bg-info';
      case 'ANALYST': return 'bg-warning text-dark';
      default: return 'bg-success';
    }
  };

  return (
    <nav className="navbar navbar-expand-lg shadow-sm fixed-top" style={{
      background: 'linear-gradient(135deg, #0d6efd 0%, #0b5ed7 100%)',
      backdropFilter: 'blur(10px)',
      zIndex: 1030,
      minHeight: '80px'
    }}>
      <div className="container-fluid px-4">
        {/* Brand */}
        <Link className="navbar-brand d-flex align-items-center text-white" to="/dashboard">
          <div className="brand-icon-wrapper me-3">
            <img 
              src="/images/zralogo.png" 
              alt="ZRA Logo" 
              height="35" 
              className="rounded-circle"
              style={{ border: '2px solid rgba(255,255,255,0.3)' }}
            />
          </div>
          <div>
            <span className="fw-bold fs-5">ZRA Help Desk</span>
            <small className="d-block text-white-50">Incident Management System</small>
          </div>
        </Link>

        {/* Mobile toggle */}
        <button 
          className="navbar-toggler border-0" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav" 
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
          style={{ color: 'white' }}
        >
          <i className="bi bi-list fs-4"></i>
        </button>

        {/* Navigation Items */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item mx-2">
              <Link 
                className={`nav-link d-flex align-items-center px-3 py-2 rounded-pill ${
                  isActive('/dashboard') ? 'active-nav-item' : 'nav-item-hover'
                }`} 
                to="/dashboard"
                style={{
                  backgroundColor: isActive('/dashboard') ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: 'white',
                  transition: 'all 0.3s ease',
                  minWidth: '120px'
                }}
              >
                <i className="bi bi-house-door fs-5 me-2"></i>
                <span className="fw-medium">Dashboard</span>
              </Link>
            </li>
            <li className="nav-item mx-2">
              <Link 
                className={`nav-link d-flex align-items-center px-3 py-2 rounded-pill ${
                  isActive('/issues') ? 'active-nav-item' : 'nav-item-hover'
                }`} 
                to="/issues"
                style={{
                  backgroundColor: isActive('/issues') ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: 'white',
                  transition: 'all 0.3s ease',
                  minWidth: '120px'
                }}
              >
                <i className="bi bi-ticket-perforated fs-5 me-2"></i>
                <span className="fw-medium">Incidents</span>
              </Link>
            </li>
            <li className="nav-item mx-2">
              <Link 
                className={`nav-link d-flex align-items-center px-3 py-2 rounded-pill ${
                  isActive('/profile') ? 'active-nav-item' : 'nav-item-hover'
                }`} 
                to="/profile"
                style={{
                  backgroundColor: isActive('/profile') ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: 'white',
                  transition: 'all 0.3s ease',
                  minWidth: '120px'
                }}
              >
                <i className="bi bi-person fs-5 me-2"></i>
                <span className="fw-medium">Profile</span>
              </Link>
            </li>
            {(user?.role?.toUpperCase() === 'ADMIN' || user?.role?.toUpperCase() === 'MANAGER') && (
              <li className="nav-item mx-2">
                <Link 
                  className={`nav-link d-flex align-items-center px-3 py-2 rounded-pill ${
                    isActive('/admin-users') ? 'active-nav-item' : 'nav-item-hover'
                  }`} 
                  to="/admin-users"
                  style={{
                    backgroundColor: isActive('/admin-users') ? 'rgba(255,255,255,0.2)' : 'transparent',
                    color: 'white',
                    transition: 'all 0.3s ease',
                    minWidth: '120px'
                  }}
                >
                  <i className="bi bi-people fs-5 me-2"></i>
                  <span className="fw-medium">Users</span>
                </Link>
              </li>
            )}
            <li className="nav-item mx-2">
              <button 
                className="nav-link d-flex align-items-center px-3 py-2 rounded-pill nav-item-hover btn border-0"
                onClick={handleLogout}
                style={{
                  backgroundColor: 'transparent',
                  color: 'white',
                  transition: 'all 0.3s ease',
                  minWidth: '120px'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.15)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                <i className="bi bi-box-arrow-right fs-5 me-2"></i>
                <span className="fw-medium">Logout</span>
              </button>
            </li>
          </ul>

          {/* User Menu */}
          <div className="d-flex align-items-center">
            <div className="dropdown">
              <button 
                className="btn d-flex align-items-center text-white rounded-pill px-3 py-2"
                id="userDropdown" 
                data-bs-toggle="dropdown" 
                aria-expanded={showUserMenu}
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
              >
                <div className="user-avatar me-2">
                  {user?.profileImage || user?.avatar ? (
                    <img 
                      src={user.profileImage || user.avatar} 
                      alt="Profile" 
                      className="rounded-circle"
                      width="32" 
                      height="32"
                      style={{ objectFit: 'cover' }}
                    />
                  ) : (
                    <div 
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: 'rgba(255,255,255,0.3)',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}
                    >
                      {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
                <div className="text-start">
                  <div className="fw-medium">{user?.firstName || user?.username}</div>
                  <small className="text-white-75">{user?.role}</small>
                </div>
              </button>
              
              <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0" style={{
                minWidth: '280px',
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(10px)'
              }}>
                <li className="px-3 py-3">
                  <div className="d-flex align-items-center">
                    <div className="user-avatar me-3">
                      {user?.profileImage || user?.avatar ? (
                        <img 
                          src={user.profileImage || user.avatar} 
                          alt="Profile" 
                          className="rounded-circle"
                          width="50" 
                          height="50"
                          style={{ objectFit: 'cover', border: '2px solid #0d6efd' }}
                        />
                      ) : (
                        <div 
                          className="rounded-circle d-flex align-items-center justify-content-center bg-primary text-white"
                          style={{
                            width: '50px',
                            height: '50px',
                            fontSize: '20px',
                            fontWeight: 'bold',
                            border: '2px solid #0d6efd'
                          }}
                        >
                          {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                        </div>
                      )}
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold text-dark mb-1">
                        {user?.firstName && user?.lastName 
                          ? `${user.firstName} ${user.lastName}` 
                          : user?.username || 'User'}
                      </div>
                      <small className="text-muted d-block mb-1">
                        <i className="bi bi-envelope me-1"></i>
                        {user?.email || 'No email'}
                      </small>
                      <div className="d-flex align-items-center gap-2">
                        <span className={`badge ${getRoleColor(user?.role)} px-2 py-1`}>
                          <i className="bi bi-person-badge me-1"></i>
                          {user?.role || 'User'}
                        </span>
                        {user?.department && (
                          <small className="text-muted">
                            <i className="bi bi-building me-1"></i>
                            {user.department}
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
                <li><hr className="dropdown-divider my-2" /></li>
                
                {/* User Stats */}
                {user?.role && (user.role.toUpperCase() === 'ADMIN' || user.role.toUpperCase() === 'MANAGER' || user.role.toUpperCase() === 'SUPPORT') && (
                  <>
                    <li className="px-3 py-2">
                      <div className="row text-center">
                        <div className="col-4">
                          <div className="fw-bold text-primary">12</div>
                          <small className="text-muted">Active Incidents</small>
                        </div>
                        <div className="col-4">
                          <div className="fw-bold text-success">45</div>
                          <small className="text-muted">Resolved</small>
                        </div>
                        <div className="col-4">
                          <div className="fw-bold text-info">8</div>
                          <small className="text-muted">This Week</small>
                        </div>
                      </div>
                    </li>
                    <li><hr className="dropdown-divider my-2" /></li>
                  </>
                )}
                
                {/* Quick Actions */}
                <li>
                  <Link className="dropdown-item d-flex align-items-center py-2" to="/profile">
                    <i className="bi bi-person-circle me-3 text-primary"></i>
                    <div>
                      <div className="fw-medium">View Profile</div>
                      <small className="text-muted">Update your information</small>
                    </div>
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item d-flex align-items-center py-2" to="/issues">
                    <i className="bi bi-ticket-perforated me-3 text-info"></i>
                    <div>
                      <div className="fw-medium">My Incident</div>
                      <small className="text-muted">View your incidents</small>
                    </div>
                  </Link>
                </li>
                <li>
                  <button className="dropdown-item d-flex align-items-center py-2">
                    <i className="bi bi-gear me-3 text-secondary"></i>
                    <div>
                      <div className="fw-medium">Settings</div>
                      <small className="text-muted">Preferences & security</small>
                    </div>
                  </button>
                </li>
                <li><hr className="dropdown-divider my-2" /></li>
                
                {/* Logout */}
                <li>
                  <button 
                    className="dropdown-item d-flex align-items-center py-2 text-danger" 
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right me-3"></i>
                    <div>
                      <div className="fw-medium">Logout</div>
                      <small className="text-muted">Sign out of your account</small>
                    </div>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .nav-item-hover:hover {
          background-color: rgba(255,255,255,0.15) !important;
          transform: translateY(-1px);
        }
        .active-nav-item {
          background-color: rgba(255,255,255,0.2) !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .dropdown-toggle::after {
          display: none;
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
