import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, downloadWithAuth } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function IssuerCertificateDetail() {
  const { certificateId: rawId } = useParams();
  const certificateId = decodeURIComponent(rawId || '').toUpperCase();
  const { token } = useAuth();
  const [cert, setCert] = useState(null);
  const [reason, setReason] = useState('Issued in error or policy violation');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [revoking, setRevoking] = useState(false);

  const load = () =>
    api(`/issuer/certificates/${encodeURIComponent(certificateId)}`, { token }).then((d) => setCert(d.data));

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

  const download = () =>
    downloadWithAuth(`/verify/${encodeURIComponent(certificateId)}/pdf`, null, `${certificateId}.pdf`);

  if (error && !cert) return <p className="alert alert-error">{error}</p>;
  if (!cert) return <p className="muted">Loading certificate…</p>;

  return (
    <div className="page-block">
      <h2 className="section-title">{cert.title}</h2>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      <dl className="detail-grid card">
        <motionDtDd label="Certificate ID" value={cert.certificateId} />
        <motionDtDd label="Recipient" value={`${cert.recipientName} (${cert.recipientEmail})`} />
        <motionDtDd label="Status" value={cert.status} />
        <motionDtDd label="Issued" value={new Date(cert.issueDate).toLocaleDateString()} />
        {cert.revocationReason && <motionDtDd label="Revocation reason" value={cert.revocationReason} />}
      </dl>
      <motionActions
        cert={cert}
        reason={reason}
        setReason={setReason}
        revoke={revoke}
        download={download}
        revoking={revoking}
        certificateId={certificateId}
      />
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

function motionActions({ cert, reason, setReason, revoke, download, revoking, certificateId }) {
  return (
    <motionActionsInner
      cert={cert}
      reason={reason}
      setReason={setReason}
      revoke={revoke}
      download={download}
      revoking={revoking}
      certificateId={certificateId}
    />
  );
}

function motionActionsInner({ cert, reason, setReason, revoke, download, revoking, certificateId }) {
  return (
    <motionActionsBlock
      cert={cert}
      reason={reason}
      setReason={setReason}
      revoke={revoke}
      download={download}
      revoking={revoking}
      certificateId={certificateId}
    />
  );
}

function motionActionsBlock({ cert, reason, setReason, revoke, download, revoking, certificateId }) {
  return (
    <div className="revoke-panel card">
      <div className="actions-row">
        <button type="button" className="btn btn-primary" onClick={download}>
          Download PDF
        </button>
        <Link to={`/verify/${encodeURIComponent(certificateId)}`} className="btn btn-secondary">
          Verify page
        </Link>
      </div>
      {cert.status !== 'revoked' ? (
        <>
          <h3>Revoke certificate</h3>
          <p className="muted small">Revoked credentials stay in the database but show as invalid when verified.</p>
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
    </div>
  );
}