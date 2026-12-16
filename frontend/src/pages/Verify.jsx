import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api, downloadWithAuth } from '../api/client';
import CertificatePreview from '../components/CertificatePreview';
import PageIntro from '../components/cairn/PageIntro';

export default function Verify() {
  const { certificateId: paramId } = useParams();
  const [search] = useSearchParams();
  const fileRef = useRef(null);
  const [certificateId, setCertificateId] = useState(paramId || search.get('id') || '');
  const [result, setResult] = useState(null);
  const [verifiedVia, setVerifiedVia] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    if (paramId) runVerifyById(paramId);
  }, [paramId]);

  const runVerifyById = async (id) => {
    const trimmed = id.trim().toUpperCase();
    if (!trimmed) return;
    setCertificateId(trimmed);
    setLoading(true);
    setError('');
    setDownloadError('');
    setResult(null);
    setVerifiedVia(null);
    try {
      const data = await api(`/verify/${encodeURIComponent(trimmed)}`);
      setResult(data.data);
      setVerifiedVia('id');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerifyById(certificateId);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setDownloadError('');
    setResult(null);
    setVerifiedVia(null);
    try {
      const form = new FormData();
      form.append('certificate', file);
      const res = await fetch('/api/verify/upload', {
        method: 'POST',
        body: form,
        credentials: 'include',
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(res.ok ? 'Invalid server response' : text || `Upload failed (${res.status})`);
      }
      if (!res.ok) throw new Error(data.message || 'Upload failed');
      setResult(data.data);
      setVerifiedVia('upload');
      if (data.data.extractedCertificateId) {
        setCertificateId(data.data.extractedCertificateId);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const downloadPdf = async (id) => {
    setDownloadError('');
    try {
      await downloadWithAuth(`/verify/${encodeURIComponent(id)}/pdf`, null, `${id}.pdf`);
    } catch (err) {
      setDownloadError(err.message || 'Could not download PDF');
    }
  };

  const outcome = result?.outcome;
  const isValid = outcome === 'VALID';
  const idForDownload = result?.certificate?.certificateId || certificateId;

  return (
    <div className="credential-verify-page">
      <PageIntro
        kicker="Public portal"
        title="Credential verification"
        subtitle="Check a certificate by ID or by uploading its PDF or photo. No account required."
        className="credential-verify-header"
      />

      <section className="verify-section card">
        <h2 className="verify-section-title">1. Verify by certificate ID</h2>
        <form className="credential-verify-form" onSubmit={handleSubmit}>
          <input
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value.toUpperCase())}
            placeholder="e.g. VC-DEMO-VALID-001"
            autoComplete="off"
          />
          <button type="submit" className="btn btn-verify" disabled={loading}>
            {loading ? 'Verifying…' : 'Verify credential'}
          </button>
        </form>
      </section>

      <p className="verify-or-divider" aria-hidden>
        OR
      </p>

      <section className="verify-section card verify-upload-zone">
        <h2 className="verify-section-title">2. Upload PDF or image</h2>
        <p className="muted small">
          Choose a certificate PDF or a photo (PNG/JPG). We read the certificate ID or QR from the file.
        </p>
        <input
          ref={fileRef}
          id="verify-file-input"
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp,image/*"
          onChange={handleUpload}
          className="verify-file-input-native"
        />
        <label htmlFor="verify-file-input" className="btn btn-primary verify-file-label">
          {uploading ? 'Reading file…' : 'Choose PDF or image'}
        </label>
        <p className="muted small verify-file-hint">Max 8 MB · PDF, JPG, PNG</p>
      </section>

      {error && <p className="alert alert-error">{error}</p>}
      {downloadError && <p className="alert alert-error">{downloadError}</p>}

      {verifiedVia === 'upload' && result?.extractedCertificateId && (
        <p className="alert alert-info">
          Read from file: <strong>{result.extractedCertificateId}</strong>
        </p>
      )}

      {result && (
        <VerifyResult
          isValid={isValid}
          outcome={outcome}
          result={result}
          onDownload={() => downloadPdf(idForDownload)}
        />
      )}
    </div>
  );
}

function VerifyResult({ isValid, outcome, result, onDownload }) {
  const c = result.certificate;
  const statusClass =
    outcome === 'VALID' ? 'valid' : outcome === 'EXPIRED' ? 'expired' : outcome === 'REVOKED' ? 'revoked' : 'invalid';

  return (
    <section className="credential-results card vc-result-pop">
      <div className={`credential-status ${statusClass}`}>
        <span className="status-icon">{isValid ? '✓' : '✕'}</span>
        <div>
          <strong>{isValid ? 'Valid credential' : outcome}</strong>
          <p>
            {isValid && c
              ? `Issued to ${c.recipientName} on ${formatDate(c.issueDate)}.`
              : result.message}
          </p>
        </div>
      </div>

      {c && (
        <>
          {isValid && (
            <div className="credential-issuer-box">
              <span className="issuer-icon">🏛</span>
              <p>
                Issued by verified organization: <strong>{c.institutionName}</strong>
              </p>
            </div>
          )}
          <p className="credential-id-display">
            Certificate ID: <code>{c.certificateId}</code>
          </p>
          {c.status === 'revoked' && c.revocationReason && (
            <p className="alert alert-error">Revocation reason: {c.revocationReason}</p>
          )}
        </>
      )}

      {(isValid || outcome === 'EXPIRED') && c && (
        <button type="button" className="btn btn-primary" onClick={onDownload}>
          Download certificate PDF
        </button>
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
    </section>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}