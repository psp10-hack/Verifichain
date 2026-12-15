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

  useEffect(() => {
    api(`/student/certificates/${certificateId}`, { token }).then((d) => setData(d.data));
  }, [certificateId, token]);

  if (!data) return <p className="muted">Loading certificate…</p>;
  const { certificate, verifyUrl, qrCodeDataUrl } = data;

  return (
    <div className="page-block">
      <h2 className="section-title">{certificate.title}</h2>
      <motionExportBar certificate={certificate} />
      <div className="card detail-split">
        <dl className="detail-grid">
          <motionDtDd label="Certificate ID" value={certificate.certificateId} />
          <motionDtDd label="Institution" value={certificate.institutionId?.name} />
          <motionDtDd label="Status" value={certificate.status} />
          <motionDtDd label="Issued" value={new Date(certificate.issueDate).toLocaleDateString()} />
        </dl>
        {qrCodeDataUrl && <img src={qrCodeDataUrl} alt="QR verification" className="qr-preview" />}
      </div>
      <CertificatePreview
        recipientName={certificate.recipientName}
        programTitle={certificate.title}
        issueDate={certificate.issueDate}
        institutionName={certificate.institutionId?.name}
        certificateId={certificate.certificateId}
        qrCodeDataUrl={qrCodeDataUrl}
        minimalFooter
      />
      <p className="muted small">{verifyUrl}</p>
    </div>
  );
}

function motionExportBar({ certificate }) {
  return (
    <motionExportBarInner certificate={certificate} />
  );
}

function motionExportBarInner({ certificate }) {
  return (
    <div className="issue-export-card card">
      <h2 className="issue-export-title">Export your certificate</h2>
      <div className="actions-row center">
        <DownloadCertificateButton certificateId={certificate.certificateId} role="student" className="btn btn-primary" />
        <Link to={`/verify/${encodeURIComponent(certificate.certificateId)}`} className="btn btn-secondary">
          Open verification page
        </Link>
      </div>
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