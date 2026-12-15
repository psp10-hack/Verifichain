import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api, downloadWithAuth } from '../api/client';
import CertificatePreview from '../components/CertificatePreview';

export default function Verify() {
  const { certificateId: paramId } = useParams();
  const [search] = useSearchParams();
  const [certificateId, setCertificateId] = useState(paramId || search.get('id') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    if (paramId) runVerify(paramId);
  }, [paramId]);

  const runVerify = async (id) => {
    const trimmed = id.trim().toUpperCase();
    if (!trimmed) return;
    setCertificateId(trimmed);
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

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setResult(null);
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
      if (data.data.extractedCertificateId) {
        setCertificateId(data.data.extractedCertificateId);
      }
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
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

  const isValid = result?.outcome === 'VALID';
  const idForDownload = result?.certificate?.certificateId || certificateId;

  return (
    <div className="credential-verify-page">
      <header className="credential-verify-header">
        <h1>Credential Verification</h1>
        <p>Enter the certificate ID, scan the QR (shows ID on your phone), or upload the PDF/image.</p>
      </header>

      <form className="credential-verify-form" onSubmit={handleSubmit}>
        <input
          value={certificateId}
          onChange={(e) => setCertificateId(e.target.value.toUpperCase())}
          placeholder="Certificate ID e.g. VC-DEMO-VALID-001"
          required
        />
        <button type="submit" className="btn btn-verify" disabled={loading}>
          {loading ? 'Verifying…' : 'Verify Credential'}
        </button>
      </form>

      <motionUpload handleUpload={handleUpload} uploading={uploading} />

      {result?.extractedCertificateId && (
        <p className="alert alert-success">Detected ID from file: <strong>{result.extractedCertificateId}</strong></p>
      )}

      {error && <p className="alert alert-error">{error}</p>}
      {downloadError && <p className="alert alert-error">{downloadError}</p>}

      {result && (
        <motionVerifyResult isValid={isValid} result={result} onDownload={() => downloadPdf(idForDownload)} />
      )}
    </div>
  );
}

function motionUpload({ handleUpload, uploading }) {
  return (
    <div className="verify-upload card">
      <h3>Upload certificate to verify</h3>
      <p className="muted small">PDF or image (PNG/JPG). We read the QR or certificate ID from the file.</p>
      <label className="btn btn-secondary btn-upload">
        {uploading ? 'Reading file…' : 'Choose PDF / image'}
        <input type="file" accept="application/pdf,image/*" onChange={handleUpload} hidden />
      </label>
    </div>
  );
}

function motionVerifyResult({ isValid, result, onDownload }) {
  const c = result.certificate;
  return (
    <div className="credential-results">
      <motionStatusBox isValid={isValid} result={result} c={c} />
      {c && (
        <div className="credential-issuer-box">
          <span className="issuer-icon">🏛</span>
          <p>
            Issued by verified organization: <strong>{c.institutionName}</strong>
          </p>
        </div>
      )}
      <p className="credential-id-display">
        Certificate ID: <code>{c?.certificateId || result.extractedCertificateId}</code>
      </p>
      {(isValid || result.outcome === 'EXPIRED') && c && (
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
    </div>
  );
}

function motionStatusBox({ isValid, result, c }) {
  return (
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
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}