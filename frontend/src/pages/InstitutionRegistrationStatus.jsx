import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client';

export default function InstitutionRegistrationStatus() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const check = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const q = new URLSearchParams({ email: email.trim() });
      const res = await api(`/institutions/registration-status?${q.toString()}`);
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div>
        <h1 className="page-title">Institution registration status</h1>
        <p className="page-subtitle">
          Enter the email you used when registering on the home page. Passwords are never shown here.
        </p>
      </div>

      <form className="form card form-narrow" onSubmit={check}>
        {error && <p className="alert alert-error">{error}</p>}
        <label>
          Issuer login email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Checking…' : 'Check status'}
        </button>
      </form>

      {result && !result.found && <p className="alert alert-error">No institution registration found for this email.</p>}

      {result?.found && (
        <div className="card form-narrow register-status-card">
          <p className={result.canLogin ? 'alert alert-success' : 'alert alert-warn'}>{result.message}</p>
          <h3>{result.institution.name}</h3>
          <dl className="detail-dl">
            <dt>Institution status</dt>
            <dd>
              <span className={`badge badge-${result.institution.status}`}>{result.institution.status}</span>
            </dd>
            <dt>Issuer approval</dt>
            <dd>
              <span className={`badge badge-${result.issuer.issuerApprovalStatus}`}>
                {result.issuer.issuerApprovalStatus}
              </span>
            </dd>
            <dt>Contact</dt>
            <dd>{result.institution.contactEmail}</dd>
            <dt>Primary issuer</dt>
            <dd>
              {result.issuer.fullName} ({result.issuer.email})
            </dd>
          </dl>
          {result.canLogin ? (
            <Link to={`/login?issuer=${encodeURIComponent(result.issuer.email)}`} className="btn btn-primary">
              Sign in as issuer
            </Link>
          ) : (
            <p className="muted small">Check again later or contact your platform administrator.</p>
          )}
        </div>
      )}

      <p className="center muted">
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}