import React, { useState } from 'react';
import { useCredVault } from '../context/CredVaultContext';

export default function VerifyCertificate() {
  const { verifyCertificate } = useCredVault();
  const [queryId, setQueryId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const cleaned = queryId.trim();
    if (!cleaned) {
      setError('Please enter a Certificate ID.');
      return;
    }

    setLoading(true);
    try {
      const data = await verifyCertificate(cleaned);
      setResult(data);
    } catch (err) {
      setError(err.message || `Certificate ID "${cleaned}" was not found.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Verify Certificate</h2>
      <form onSubmit={handleVerify} className="inline-form">
        <input
          type="text"
          placeholder="e.g. CERT-1733512345678"
          value={queryId}
          onChange={(e) => setQueryId(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {result && (
        <div className="result-box">
          <p><strong>Holder Name:</strong> {result.name}</p>
          <p><strong>Phone:</strong> {result.phone}</p>
          <p>
            <strong>Issued On:</strong>{' '}
            {result.issuedOn ? new Date(result.issuedOn).toLocaleString() : 'N/A'}
          </p>
          <p>
            <strong>Status:</strong>{' '}
            <span
              style={{
                fontWeight: 'bold',
                color: result.status === 'Valid' ? 'green' : 'red',
              }}
            >
              {result.status}
            </span>
          </p>
        </div>
      )}
    </section>
  );
}