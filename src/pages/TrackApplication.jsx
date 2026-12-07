import React, { useState } from 'react';
import { useCredVault } from '../context/CredVaultContext';

export default function TrackApplication() {
  const { trackApplication } = useCredVault();
  const [queryId, setQueryId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const cleaned = queryId.trim();
    if (!cleaned) {
      setError('Please enter an Application ID.');
      return;
    }

    setLoading(true);
    try {
      const data = await trackApplication(cleaned);
      setResult(data);
    } catch (err) {
      setError(err.message || `Application ID "${cleaned}" was not found.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Track Application</h2>
      <form onSubmit={handleTrack} className="inline-form">
        <input
          type="text"
          placeholder="e.g. APP-1733512345678"
          value={queryId}
          onChange={(e) => setQueryId(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Tracking...' : 'Track'}
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {result && (
        <div className="result-box">
          <p><strong>Applicant Name:</strong> {result.name}</p>
          <p><strong>Status:</strong> {result.status}</p>
          <p>
            <strong>Submitted Date:</strong>{' '}
            {result.submittedAt ? new Date(result.submittedAt).toLocaleString() : 'N/A'}
          </p>
        </div>
      )}
    </section>
  );
}