import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';
import { useAuth } from '../../context/AuthContext';
import CertificatePreview from '../../components/CertificatePreview';

export default function IssuerCertificateDetail() {
  const { certificateId: rawId } = useParams();
  const certificateId = decodeURIComponent(rawId || '').toUpperCase();
  const { token } = useAuth();
  const [payload, setPayload] = useState(null);
  const [reason, setReason] = useState('Issued in error or policy violation');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [revoking, setRevoking] = useState(false);

  const load = () =>
    api(`/issuer/certificates/${encodeURIComponent(certificateId)}`, { token }).then((d) => setPayload(d.data));

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [certificateId, token]);

  const revoke = async () => {
    if (!window.confirm(`Revoke certificate ${certificateId}? This cannot be undone.`)) return;
    setRevoking(true);
    setError('');
    setMessage('');
    try {
      await api(`/issuer/certificates/${encodeURIComponent(certificateId)}/revoke`, {
        method: 'POST',
        body: { reason },
        token,
      });
      setMessage('Certificate revoked successfully. Public verification will show REVOKED.');
      await load();
    } catch (err) {
      setError(err.message || 'Revocation failed');
    } finally {
      setRevoking(false);
    }
  };

  if (error && !payload) return <p className="alert alert-error">{error}</p>;
  if (!payload) return <p className="muted">Loading certificate…</p>;

  const { certificate: cert, verifyUrl, qrCodeDataUrl } = payload;
  const institutionName = cert.institutionId?.name || 'Institution';

  return (
    <div className="page-block issuer-cert-detail">
      <Link to="/issuer/certificates" className="back-link">
        ← Back to certificates
      </Link>

      <header className="issuer-cert-detail-header">
        <motionHeaderTitle cert={cert} />
        <motionStatusBadge status={cert.status} />
      </header>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <div className="issue-export-card card">
        <h2 className="issue-export-title">Download PDF</h2>
        <p className="muted small">
          Save this certificate, then on the public <Link to="/verify">Verify</Link> page use <strong>Upload PDF or image</strong>{' '}
          (section 2) to confirm it is authentic.
        </p>
        <motionExportActions certificateId={certificateId} />
      </div>

      <section className="issuer-cert-preview-section">
        <h3 className="subsection-title">Certificate preview</h3>
        <CertificatePreview
          recipientName={cert.recipientName}
          programTitle={cert.eventCourse || cert.title}
          issueDate={cert.issueDate}
          institutionName={institutionName}
          certificateId={cert.certificateId}
          qrCodeDataUrl={qrCodeDataUrl}
        />
        {cert.status === 'revoked' && <p className="cert-revoked-overlay-label">This credential has been revoked</p>}
      </section>

      <section className="card issuer-cert-metadata">
        <h3 className="subsection-title">Credential details</h3>
        <dl className="detail-grid detail-grid-wide">
          <Detail label="Certificate ID" value={cert.certificateId} mono />
          <Detail label="Status" value={cert.status} />
          <Detail label="Recipient name" value={cert.recipientName} />
          <Detail label="Email" value={cert.recipientEmail} />
          <Detail label="Mobile" value={cert.mobile || '—'} />
          <Detail label="Event / course" value={cert.eventCourse || '—'} />
          <Detail label="Certificate title" value={cert.title} />
          <Detail label="Course info" value={cert.courseInfo || '—'} />
          <Detail label="Description" value={cert.description || '—'} />
          <Detail label="Institution" value={institutionName} />
          <Detail
            label="Issued by"
            value={
              cert.issuedByUserId
                ? `${cert.issuedByUserId.fullName || cert.issuedByUserId.email} (${cert.issuedByUserId.email})`
                : '—'
            }
          />
          <Detail label="Issue date" value={formatDate(cert.issueDate)} />
          <Detail label="Expiry date" value={cert.expiryDate ? formatDate(cert.expiryDate) : 'No expiry'} />
          <Detail label="Font style" value={cert.fontStyle || 'Playfair Display'} />
          {cert.revokedAt && <Detail label="Revoked on" value={formatDate(cert.revokedAt)} />}
          {cert.revocationReason && <Detail label="Revocation reason" value={cert.revocationReason} />}
          <Detail label="Integrity hash" value={cert.integrityHash} mono />
          <Detail label="Record created" value={formatDateTime(cert.createdAt)} />
          <Detail label="Last updated" value={formatDateTime(cert.updatedAt)} />
        </dl>
        <p className="muted small verify-url-line">
          Public verification:{' '}
          <a href={verifyUrl} target="_blank" rel="noreferrer">
            {verifyUrl}
          </a>
        </p>
      </section>

      <div className="revoke-panel card">
        <motionActions cert={cert} reason={reason} setReason={setReason} revoke={revoke} revoking={revoking} certificateId={certificateId} />
      </div>
    </div>
  );
}

function motionHeaderTitle({ cert }) {
  return (
    <div>
      <h2 className="section-title">{cert.title}</h2>
      <p className="page-subtitle">{cert.recipientName}</p>
    </div>
  );
}

function motionStatusBadge({ status }) {
  const cls =
    status === 'active' ? 'badge-active' : status === 'revoked' ? 'badge-revoked-status' : 'badge-expired';
  return <span className={`cert-status-pill ${cls}`}>{status}</span>;
}

function Detail({ label, value, mono }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className={mono ? 'mono-wrap' : undefined}>{value}</dd>
    </>
  );
}

function motionExportActions({ certificateId }) {
  return (
    <div className="actions-row center">
      <DownloadCertificateButton certificateId={certificateId} role="issuer" className="btn btn-primary" label="Download PDF" />
      <Link to="/verify" className="btn btn-secondary">
        Go to Verify page
      </Link>
      <Link to={`/verify/${encodeURIComponent(certificateId)}`} className="btn btn-secondary">
        Verify this ID
      </Link>
    </div>
  );
}

function motionActions({ cert, reason, setReason, revoke, revoking, certificateId }) {
  return (
    <>
      {cert.status !== 'revoked' ? (
        <>
          <h3>Revoke certificate</h3>
          <p className="muted small">Revoked credentials remain on record but fail public verification.</p>
          <label>
            Reason
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for revocation" />
          </label>
          <button type="button" className="btn btn-danger" onClick={revoke} disabled={revoking}>
            {revoking ? 'Revoking…' : 'Revoke certificate'}
          </button>
        </>
      ) : (
        <p className="badge badge-revoked">This certificate is revoked</p>
      )}
    </>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}