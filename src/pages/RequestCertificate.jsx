import React, { useState } from 'react';
import { useCredVault } from '../context/CredVaultContext';

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi'
];

export default function RequestCertificate() {
  const { submitApplication } = useCredVault();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    gender: '',
    city: '',
    state: '',
  });
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmittedId('');
    setLoading(true);

    try {
      const applicationId = await submitApplication(form);
      setSubmittedId(applicationId);
      setForm({ name: '', phone: '', gender: '', city: '', state: '' });
    } catch (err) {
      setError(err.message || 'Failed to submit certificate request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Request Certificate</h2>

      <form onSubmit={handleSubmit} className="form-grid">
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={handleChange}
          required
        />
        <select name="gender" value={form.gender} onChange={handleChange} required>
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <input
          type="text"
          name="city"
          placeholder="City"
          value={form.city}
          onChange={handleChange}
          required
        />
        <select name="state" value={form.state} onChange={handleChange} required>
          <option value="">Select State</option>
          {STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {submittedId && (
        <div className="result-box">
          <p><strong>Application Submitted Successfully!</strong></p>
          <p>Your Application ID: <code>{submittedId}</code></p>
          <small>Save this ID to track your status on the Track Application page.</small>
        </div>
      )}
    </section>
  );
}