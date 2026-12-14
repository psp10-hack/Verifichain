import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, token, refresh } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    jobTitle: user?.jobTitle || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const save = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api('/auth/profile', { method: 'PATCH', body: form, token });
      setMessage('Profile updated.');
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-block">
      <h2 className="section-title">Profile</h2>
      <p className="page-subtitle">
        {user?.email} · {user?.role}
      </p>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      <form className="form card form-narrow" onSubmit={save}>
        <label>
          Full name
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        {user?.role === 'issuer' && (
          <label>
            Job title
            <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
          </label>
        )}
        <button type="submit" className="btn btn-primary">
          Save changes
        </button>
      </form>
    </div>
  );
}