import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export default function AdminCertificates() {
  const {
    certificates,
    isAdmin,
    fetchCertificates,
    revokeCertificate,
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
        await fetchCertificates();
      } catch (err) {
        setError(err.message || 'Failed to load certificates.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAdmin, navigate]);

  const handleRevoke = async (certificateId) => {
    setError('');
    setSuccess('');
    setActionId(certificateId);
    try {
      await revokeCertificate(certificateId);
      setSuccess(`Certificate ${certificateId} has been revoked.`);
    } catch (err) {
      setError(err.message || 'Failed to revoke certificate.');
    } finally {
      setActionId('');
    }
  };

  return (
    <section className="card wide-card">
      <h2>Issued Certificates</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <p>Loading certificates...</p>
      ) : certificates.length === 0 ? (
        <p>No certificates issued yet.</p>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Certificate ID</th>
                <th>Application ID</th>
                <th>Holder Name</th>
                <th>Phone</th>
                <th>Issued On</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert.certificateId}>
                  <td><code>{cert.certificateId}</code></td>
                  <td><code>{cert.applicationId}</code></td>
                  <td>{cert.name}</td>
                  <td>{cert.phone}</td>
                  <td>
                    {cert.issuedOn ? new Date(cert.issuedOn).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <strong style={{ color: cert.status === 'Valid' ? 'green' : 'red' }}>
                      {cert.status}
                    </strong>
                  </td>
                  <td>
                    {cert.status === 'Valid' ? (
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={actionId === cert.certificateId}
                        onClick={() => handleRevoke(cert.certificateId)}
                      >
                        {actionId === cert.certificateId ? 'Revoking...' : 'Revoke'}
                      </button>
                    ) : (
                      <span>Revoked</span>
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