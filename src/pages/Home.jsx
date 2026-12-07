import React from 'react';
import { Link } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export default function Home() {
  const { isAdmin } = useCredVault();

  return (
    <section className="card">
      <h1>Digital Certificate Issuance & Verification</h1>
      <p>
        Apply for official certificates, track your application status in real time, and verify
        issued credentials instantly.
      </p>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '20px' }}>
        <Link to="/request" className="btn btn-primary">
          Request Certificate
        </Link>
        <Link to="/track" className="btn btn-secondary">
          Track Application
        </Link>
        <Link to="/verify" className="btn btn-secondary">
          Verify Certificate
        </Link>
        <Link to={isAdmin ? '/admin/applications' : '/admin/login'} className="btn btn-secondary">
          {isAdmin ? 'Admin Dashboard' : 'Admin Login'}
        </Link>
      </div>
    </section>
  );
}