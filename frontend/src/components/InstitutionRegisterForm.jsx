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
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const loginEmail = (form.email.trim() || form.contactEmail.trim()).toLowerCase();

  const step1Valid =
    form.fullName.trim() &&
    form.password.length >= 8 &&
    (form.email.trim() || form.contactEmail.trim());

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);
    try {
      const body = {
        ...form,
        email: loginEmail,
        contactEmail: form.contactEmail.trim() || form.email.trim(),
      };
      const res = await api('/institutions/register', { method: 'POST', body });
      setSubmittedEmail(loginEmail);
      setMessage(
        res.data?.message ||
          'Registration submitted. An administrator will review your institution and issuer account.'
      );
      setForm(initial);
      setStep(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (message) {
    return (
      <motionSuccessPanel message={message} email={submittedEmail} onReset={() => setMessage('')} />
    );
  }

  return (
    <form className="form institution-register-form" onSubmit={submit} id="institution-register">
      <h2>Register your institution</h2>
      <p className="muted small">
        Step {step} of 2 — create your <strong>issuer sign-in</strong>, then submit your{' '}
        <strong>institution</strong> for admin approval.
      </p>
      {error && <p className="alert alert-error">{error}</p>}

      <div className="register-steps" aria-label="Registration progress">
        <span className={step === 1 ? 'register-step active' : 'register-step done'}>1. Sign up</span>
        <span className={step === 2 ? 'register-step active' : 'register-step'}>2. Institution</span>
      </div>

      {step === 1 && (
        <motionStepOne form={form} setForm={setForm} step1Valid={step1Valid} onNext={() => setStep(2)} />
      )}

      {step === 2 && (
        <>
          <h3 className="form-section-label">Institution profile</h3>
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

          <motionAccountSummary email={loginEmail} fullName={form.fullName} />

          <div className="actions-row">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
              Back
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || !form.name.trim()}>
              {submitting ? 'Submitting…' : 'Submit for admin approval'}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

function motionStepOne({ form, setForm, step1Valid, onNext }) {
  return (
    <>
      <h3 className="form-section-label">Issuer account (sign up)</h3>
      <label>
        Your full name
        <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
      </label>
      <div className="form-row">
        <label>
          Login email
          <input
            type="email"
            value={form.email}
            placeholder="Used to sign in after approval"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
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
      <p className="muted small">Student accounts use the separate student sign-up page.</p>
      <button type="button" className="btn btn-primary" disabled={!step1Valid} onClick={onNext}>
        Continue to institution details
      </button>
    </>
  );
}

function motionAccountSummary({ email, fullName }) {
  return (
    <div className="card register-summary">
      <p className="muted small">Signing up as issuer</p>
      <p>
        <strong>{fullName}</strong> · <code>{email}</code>
      </p>
    </div>
  );
}

function motionSuccessPanel({ message, email, onReset }) {
  return (
    <div className="form institution-register-form register-success">
      <h2>Registration received</h2>
      <p className="alert alert-success">{message}</p>
      <ol className="steps">
        <li>Platform admin reviews your institution in the admin console.</li>
        <li>After approval, sign in with <code>{email}</code> on the login page.</li>
        <li>You land in the issuer workspace to issue certificates.</li>
      </ol>
      <div className="actions-row">
        <Link to={`/login?issuer=${encodeURIComponent(email)}`} className="btn btn-primary">
          Go to sign in
        </Link>
        <Link to="/institution-status" className="btn btn-secondary" state={{ email }}>
          Check approval status
        </Link>
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          Register another
        </button>
      </div>
    </div>
  );
}