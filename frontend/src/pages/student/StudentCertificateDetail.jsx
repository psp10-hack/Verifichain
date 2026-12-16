import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';
import CertificatePreview from '../../components/CertificatePreview';

export default function StudentCertificateDetail() {
  const { certificateId } = useParams();
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = decodeURIComponent(certificateId || '').trim();
    setError('');
    api(`/student/certificates/${encodeURIComponent(id)}`, { token })
      .then((d) => setData(d.data))
      .catch((e) => setError(e.message));
  }, [certificateId, token]);

  if (error) {
    return (
      <div className="page-block">
        <p className="alert alert-error">{error}</p>
        <Link to="/student" className="btn btn-secondary">
          Back to my certificates
        </Link>
        {certificateId && <p className="muted small">ID tried: {certificateId}</p>}
      </div>
    );
  }

  if (!data) return <p className="muted">Loading certificate…</p>;

  const { certificate, verifyUrl, qrCodeDataUrl } = data;

  return (
    <div className="page-block">
      <Link to="/student" className="btn btn-ghost btn-sm">
        ← My certificates
      </Link>
      <h2 className="section-title">{certificate.title}</h2>

      <div className="issue-export-card card">
        <h2 className="issue-export-title">Export your certificate</h2>
        <div className="actions-row center">
          <DownloadCertificateButton certificateId={certificate.certificateId} role="student" className="btn btn-primary" />
          <Link to={`/verify/${encodeURIComponent(certificate.certificateId)}`} className="btn btn-secondary">
            Open verification page
          </Link>
        </div>
      </div>

      <div className="card detail-split">
        <dl className="detail-grid">
          <DetailRow label="Certificate ID" value={certificate.certificateId} />
          <DetailRow label="Institution" value={certificate.institutionId?.name} />
          <DetailRow label="Status" value={certificate.status} />
          <DetailRow label="Issued" value={new Date(certificate.issueDate).toLocaleDateString()} />
        </dl>
        {qrCodeDataUrl && <img src={qrCodeDataUrl} alt="QR verification" className="qr-preview" />}
      </div>

      <CertificatePreview
        recipientName={certificate.recipientName}
        programTitle={certificate.title}
        issueDate={certificate.issueDate}
        institutionName={certificate.institutionId?.name}
        certificateId={certificate.certificateId}
        fontStyle={certificate.fontStyle}
        qrCodeDataUrl={qrCodeDataUrl}
        minimalFooter
      />
      <p className="muted small">{verifyUrl}</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value || '—'}</dd>
    </>
  );
}