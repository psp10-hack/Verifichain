import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import CertificatePreview from '../components/CertificatePreview';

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

  const isValid = result?.outcome === 'VALID';

  return (
    <div className="credential-verify-page">
      <header className="credential-verify-header">
        <h1>Credential Verification</h1>
        <p>Verify the authenticity of a digital credential by entering its unique ID below.</p>
      </header>

      <form className="credential-verify-form" onSubmit={handleSubmit}>
        <input
          value={certificateId}
          onChange={(e) => setCertificateId(e.target.value)}
          placeholder="e.g. VC-DEMO-VALID-001"
          required
        />
        <button type="submit" className="btn btn-verify" disabled={loading}>
          {loading ? 'Verifying…' : '🔍 Verify Credential'}
        </button>
      </form>

      {error && <p className="alert alert-error">{error}</p>}

      {result && (
        <motionVerifyResult isValid={isValid} result={result} />
      )}
    </div>
  );
}

function motionVerifyResult({ isValid, result }) {
  const c = result.certificate;
  return (
    <div className="credential-results">
      <div className={`credential-status ${isValid ? 'valid' : 'invalid'}`}>
        <span className="status-icon">{isValid ? '✓' : '!'}</span>
        <div>
          <strong>{isValid ? 'Valid Credential' : result.outcome}</strong>
          <p>
            {isValid && c
              ? `Issued to ${c.recipientName} on ${formatDate(c.issueDate)}.`
              : result.message}
          </p>
        </div>
      </div>
      {c && (
        <div className="credential-issuer-box">
          <span className="issuer-icon">🏛</span>
          <p>
            Issued by verified organization: <strong>{c.institutionName}</strong>
          </p>
        </div>
      )}
      {isValid && c && (
        <CertificatePreview
          recipientName={c.recipientName}
          programTitle={c.title || c.courseInfo}
          issueDate={c.issueDate}
          institutionName={c.institutionName}
          certificateId={c.certificateId}
          qrCodeDataUrl={result.qrCodeDataUrl}
        />
      )}
    </div>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}