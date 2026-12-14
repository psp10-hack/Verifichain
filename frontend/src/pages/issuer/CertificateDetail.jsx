import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, downloadWithAuth } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function IssuerCertificateDetail() {
  const { certificateId } = useParams();
  const { token } = useAuth();
  const [cert, setCert] = useState(null);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api(`/issuer/certificates/${certificateId}`, { token }).then((d) => setCert(d.data));
  }, [certificateId, token]);

  const revoke = async () => {
    if (!window.confirm('Revoke this certificate?')) return;
    await api(`/issuer/certificates/${certificateId}/revoke`, {
      method: 'POST',
      body: { reason },
      token,
    });
    setMessage('Certificate revoked.');
    const refreshed = await api(`/issuer/certificates/${certificateId}`, { token });
    setCert(refreshed.data);
  };

  const download = () =>
    downloadWithAuth(`/issuer/certificates/${certificateId}/pdf`, token, `${certificateId}.pdf`);

  if (!cert) return <p className="muted">Loading certificate…</p>;

  return (
    <div className="page-block">
      <h2 className="section-title">{cert.title}</h2>
      {message && <p className="alert alert-success">{message}</p>}
      <dl className="detail-grid card">
        <motionDtDd label="Certificate ID" value={cert.certificateId} />
        <motionDtDd label="Recipient" value={`${cert.recipientName} (${cert.recipientEmail})`} />
        <motionDtDd label="Status" value={cert.status} />
        <motionDtDd label="Issued" value={new Date(cert.issueDate).toLocaleDateString()} />
      </dl>
      <motionActions cert={cert} reason={reason} setReason={setReason} revoke={revoke} download={download} />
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

function motionActions({ cert, reason, setReason, revoke, download }) {
  return (
    <div className="actions-row">
      <button type="button" className="btn btn-secondary" onClick={download}>
        Download PDF
      </button>
      {cert.status !== 'revoked' && (
        <>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Revocation reason" />
          <button type="button" className="btn btn-danger" onClick={revoke}>
            Revoke
          </button>
        </>
      )}
    </div>
  );
}