import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';

const OUTCOME_CLASS = {
  VALID: 'badge-valid',
  REVOKED: 'badge-revoked',
  EXPIRED: 'badge-expired',
  TAMPERED: 'badge-tampered',
  'ISSUER UNVERIFIED': 'badge-warn',
  'INVALID / NOT FOUND': 'badge-invalid',
};

export default function Verify() {
  const { certificateId: paramId } = useParams();
  const [search] = useSearchParams();
  const [certificateId, setCertificateId] = useState(paramId || search.get('id') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (paramId) runVerify(paramId);
  }, [paramId]);

  const runVerify = async (id) => {
    const trimmed = id.trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await api(`/verify/${encodeURIComponent(trimmed)}`);
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerify(certificateId);
  };

  return (
    <div className="verify-page">
      <div className="verify-header">
        <h1 className="page-title">Public certificate verification</h1>
        <p className="page-subtitle">Enter a certificate ID or open a link from a QR code — no login required.</p>
      </div>

      <form className="form card form-narrow verify-form" onSubmit={handleSubmit}>
        <label>
          Certificate ID
          <input
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            placeholder="e.g. VC-DEMO-VALID-001"
            required
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Checking…' : 'Verify'}
        </button>
      </form>

      {error && <p className="alert alert-error">{error}</p>}

      {result && (
        <div className="card verify-result">
          <span className={`badge ${OUTCOME_CLASS[result.outcome] || 'badge-warn'}`}>{result.outcome}</span>
          <p>{result.message}</p>
          {result.certificate && (
            <dl className="detail-grid">
              <motionDtDd label="Title" value={result.certificate.title} />
              <motionDtDd label="Recipient" value={result.certificate.recipientName} />
              <motionDtDd label="Institution" value={result.certificate.institutionName} />
              <motionDtDd label="Issue date" value={formatDate(result.certificate.issueDate)} />
              {result.certificate.expiryDate && (
                <motionDtDd label="Expiry" value={formatDate(result.certificate.expiryDate)} />
              )}
              <motionDtDd label="Record status" value={result.certificate.status} />
            </dl>
          )}
        </div>
      )}
    </div>
  );
}

function motionDtDd({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}