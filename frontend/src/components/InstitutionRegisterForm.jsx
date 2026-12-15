import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

const initial = {
  name: '',
  contactEmail: '',
  registrationNumber: '',
  address: '',
  website: '',
  fullName: '',
  email: '',
  password: '',
  jobTitle: 'Institution primary contact',
};

export default function InstitutionRegisterForm() {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const loginEmail = form.email.trim().toLowerCase();
    const contactEmail = (form.contactEmail.trim() || form.email.trim()).toLowerCase();

    if (!form.fullName.trim() || !loginEmail || form.password.length < 8 || !form.name.trim()) {
      setError('Please fill in your name, email, password (8+ characters), and institution name.');
      return;
    }

    setSubmitting(true);
    try {
      const body = {
        ...form,
        email: loginEmail,
        contactEmail,
      };
      const res = await api('/institutions/register', { method: 'POST', body });
      setSubmittedEmail(loginEmail);
      setMessage(
        res.data?.message ||
          'Submitted for admin approval. You can log in as an issuer after an administrator approves your institution.'
      );
      setForm(initial);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (message) {
    return (
      <MotionReceivedPanel message={message} email={submittedEmail} onReset={() => setMessage('')} />
    );
  }

  return (
    <form className="form institution-register-form" onSubmit={submit} id="institution-register">
      <h2>Register your institution</h2>
      <p className="muted small">
        <strong>Sign up</strong> as an issuer, add your institution below, and <strong>submit for approval</strong>.
        You can <strong>log in</strong> only after a platform admin approves you.
      </p>
      {error && <p className="alert alert-error">{error}</p>}

      <div className="register-steps" aria-hidden>
        <span className="register-step active">1. Sign up</span>
        <span className="register-step active">2. Institution</span>
      </div>

      <section className="register-panel card">
        <h3 className="form-section-label">1. Sign up (issuer account)</h3>
        <label>
          Your full name
          <input
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
          />
        </label>
        <div className="form-row">
          <label>
            Email (sign-up &amp; log-in)
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              minLength={8}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>
        </div>
        <label>
          Job title
          <input
            name="jobTitle"
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
          />
        </label>
      </section>

      <section className="register-panel card">
        <h3 className="form-section-label">2. Institution details</h3>
        <label>
          Institution name
          <input
            name="institutionName"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </label>
        <div className="form-row">
          <label>
            Contact email
            <input
              type="email"
              name="contactEmail"
              placeholder="Same as sign-up email if blank"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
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
      </section>

      <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit for admin approval'}
      </button>
      <p className="muted small center">
        Students: use <Link to="/register">student sign up</Link> instead.
      </p>
    </form>
  );
}

function MotionReceivedPanel({ message, email, onReset }) {
  return (
    <div className="form institution-register-form register-success">
      <h2>Submitted for approval</h2>
      <p className="alert alert-success">{message}</p>
      <ol className="steps">
        <li>Platform admin reviews your institution in the admin console.</li>
        <li>After approval, <strong>log in</strong> with <code>{email}</code> and your password.</li>
        <li>You then enter the issuer workspace to issue certificates.</li>
      </ol>
      <div className="actions-row">
        <Link to={`/login?issuer=${encodeURIComponent(email)}`} className="btn btn-secondary">
          Go to log in
        </Link>
        <Link to="/institution-status" className="btn btn-secondary" state={{ email }}>
          Check approval status
        </Link>
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          Submit another registration
        </button>
      </div>
    </div>
  );
}