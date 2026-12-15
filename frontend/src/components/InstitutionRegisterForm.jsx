import { useState } from 'react';
import { api } from '../api/client';

export default function InstitutionRegisterForm() {
  const [form, setForm] = useState({
    name: '',
    contactEmail: '',
    registrationNumber: '',
    address: '',
    website: '',
    fullName: '',
    email: '',
    password: '',
    jobTitle: 'Institution primary contact',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);
    try {
      const body = {
        ...form,
        email: form.email.trim() || form.contactEmail.trim(),
      };
      const res = await api('/institutions/register', { method: 'POST', body });
      setMessage(res.data?.message || 'Registration submitted. An administrator will review your institution.');
      setForm({
        name: '',
        contactEmail: '',
        registrationNumber: '',
        address: '',
        website: '',
        fullName: '',
        email: '',
        password: '',
        jobTitle: 'Institution primary contact',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form institution-register-form" onSubmit={submit}>
      <h2>Register your institution</h2>
      <p className="muted small">
        Create your institution profile and issuer login. After an administrator approves your registration, sign in
        from the login page to issue certificates.
      </p>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <h3 className="form-section-label">Institution</h3>
      <label>
        Institution name
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </label>
      <div className="form-row">
        <label>
          Contact email
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            required
          />
        </label>
        <label>
          Registration number (optional)
          <input
            value={form.registrationNumber}
            onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
          />
        </label>
      </div>
      <label>
        Address (optional)
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </label>
      <label>
        Website (optional)
        <input
          type="url"
          placeholder="https://"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
      </label>

      <h3 className="form-section-label">Your issuer account</h3>
      <label>
        Full name
        <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
      </label>
      <div className="form-row">
        <label>
          Login email
          <input
            type="email"
            value={form.email}
            placeholder="Defaults to contact email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>
      </div>
      <label>
        Job title
        <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
      </label>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit for approval'}
      </button>
    </form>
  );
}