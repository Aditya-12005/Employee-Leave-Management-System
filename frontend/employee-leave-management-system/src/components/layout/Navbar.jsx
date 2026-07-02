import React, { useContext } from 'react';
import { LogOut, User } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import './layout.css';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <div className="logo-icon">L</div>
        <span className="logo-text gradient-text">Employee Leave Management System</span>
      </div>

      <div className="navbar-actions">
        {user && (
          <>
            <div className="user-profile">
              <div className="avatar">
                <User size={18} />
              </div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{user.role}</span>
              </div>
            </div>
            <button className="btn-logout" onClick={logout} title="Logout">
              <LogOut size={18} />
            </button>
          </>
        )}
      </div>
    </header>
  );
};
