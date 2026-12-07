import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export default function Navbar() {
  const { isAdmin, logoutAdmin } = useCredVault();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Link to="/">CredVault</Link>
      </div>

      <nav className="navbar-links" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        {/* Citizen Links */}
        <Link to="/request">Request Certificate</Link>
        <Link to="/track">Track Application</Link>
        <Link to="/verify">Verify Certificate</Link>

        {/* Admin Links */}
        {isAdmin ? (
          <>
            <Link to="/admin/applications">Applications</Link>
            <Link to="/admin/certificates">Certificates</Link>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/admin/login">Admin Login</Link>
        )}
      </nav>
    </header>
  );
}