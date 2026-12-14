import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, downloadWithAuth } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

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
    <motionBlock
      certificate={certificate}
      verifyUrl={verifyUrl}
      qrCodeDataUrl={qrCodeDataUrl}
      token={token}
    />
  );
}

function motionBlock({ certificate, verifyUrl, qrCodeDataUrl, token }) {
  return (
    <div className="page-block">
      <h2 className="section-title">{certificate.title}</h2>
      <div className="card detail-split">
        <dl className="detail-grid">
          <motionDtDd label="Certificate ID" value={certificate.certificateId} />
          <motionDtDd label="Institution" value={certificate.institutionId?.name} />
          <motionDtDd label="Status" value={certificate.status} />
          <motionDtDd label="Issued" value={new Date(certificate.issueDate).toLocaleDateString()} />
        </dl>
        {qrCodeDataUrl && <img src={qrCodeDataUrl} alt="QR verification" className="qr-preview" />}
      </div>
      <div className="actions-row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            downloadWithAuth(`/student/certificates/${certificate.certificateId}/pdf`, token, `${certificate.certificateId}.pdf`)
          }
        >
          Download PDF
        </button>
        <Link to={`/verify/${certificate.certificateId}`} className="btn btn-secondary">
          Open verification page
        </Link>
      </div>
      <p className="muted small">{verifyUrl}</p>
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