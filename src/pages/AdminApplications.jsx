import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export default function AdminApplications() {
  const {
    applications,
    isAdmin,
    fetchApplications,
    approveApplication,
    rejectApplication,
  } = useCredVault();

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isAdmin && !localStorage.getItem('adminToken')) {
      navigate('/admin/login');
      return;
    }

    const loadData = async () => {
      try {
        await fetchApplications();
      } catch (err) {
        setError(err.message || 'Failed to load applications.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAdmin, navigate]);

  const handleApprove = async (applicationId) => {
    setError('');
    setSuccess('');
    setActionId(applicationId);
    try {
      await approveApplication(applicationId);
      setSuccess(`Application ${applicationId} approved and certificate issued.`);
    } catch (err) {
      setError(err.message || 'Failed to approve application.');
    } finally {
      setActionId('');
    }
  };

  const handleReject = async (applicationId) => {
    setError('');
    setSuccess('');
    setActionId(applicationId);
    try {
      await rejectApplication(applicationId);
      setSuccess(`Application ${applicationId} rejected.`);
    } catch (err) {
      setError(err.message || 'Failed to reject application.');
    } finally {
      setActionId('');
    }
  };

  return (
    <section className="card wide-card">
      <h2>Manage Applications</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <p>Loading applications...</p>
      ) : applications.length === 0 ? (
        <p>No applications found.</p>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>City, State</th>
                <th>Submitted On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.applicationId}>
                  <td><code>{app.applicationId}</code></td>
                  <td>{app.name}</td>
                  <td>{app.phone}</td>
                  <td>{app.city}, {app.state}</td>
                  <td>
                    {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <strong>{app.status}</strong>
                  </td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    {app.status === 'Pending' ? (
                      <>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={actionId === app.applicationId}
                          onClick={() => handleApprove(app.applicationId)}
                        >
                          {actionId === app.applicationId ? 'Processing...' : 'Approve'}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          disabled={actionId === app.applicationId}
                          onClick={() => handleReject(app.applicationId)}
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}