import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export default function AdminLogin() {
  const { loginAdmin, isAdmin } = useCredVault();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect immediately if already logged in
  useEffect(() => {
    if (isAdmin || localStorage.getItem('adminToken')) {
      navigate('/admin/applications');
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginAdmin({ username: username.trim(), password });
      navigate('/admin/applications');
    } catch (err) {
      setError(err.message || 'Invalid admin username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" style={{ maxWidth: '420px', margin: '40px auto' }}>
      <h2>Admin Login</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="text"
          placeholder="Admin Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      {error && <div className="alert alert-error" style={{ marginTop: '12px' }}>{error}</div>}
    </section>
  );
}