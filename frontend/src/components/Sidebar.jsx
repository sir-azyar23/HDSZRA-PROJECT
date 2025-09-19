import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ role }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <div className="bg-light border-end vh-100 p-3" style={{width: '220px'}}>
      <h5>Navigation</h5>
      <ul className="nav flex-column">
        <li className="nav-item mb-2">
          <Link className="nav-link" to="/dashboard">Home</Link>
        </li>
        <li className="nav-item mb-2">
          <Link className="nav-link" to="/issues">Incidents</Link>
        </li>
        <li className="nav-item mb-2">
          <Link className="nav-link" to="/profile">Profile</Link>
        </li>
        {role === 'admin' && (
          <li className="nav-item mb-2">
            <span className="nav-link">Admin Panel</span>
          </li>
        )}
      </ul>
    </div>
  );
};

export default Sidebar;
