import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import CertificatePreview from '../../components/CertificatePreview';

export default function IssuerDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [previewCert, setPreviewCert] = useState(null);

  useEffect(() => {
    api('/issuer/dashboard', { token }).then((d) => {
      setData(d.data);
      if (d.data.recent?.[0]) setPreviewCert(d.data.recent[0]);
    });
  }, [token]);

  if (!data) return <p className="muted">Loading certificate management…</p>;

  const { institution, stats, recent } = data;

  return (
    <div className="cert-mgmt-page">
      <header className="cert-mgmt-header">
        <div>
          <p className="vc-kicker">Issuer</p>
          <h1 className="vc-serif">Certificate management</h1>
          <p className="page-subtitle">Generate, manage and track credentials for {institution?.name}.</p>
        </div>
        <div className="cert-mgmt-actions">
          <Link to="/issuer/issue" className="btn btn-primary">
            + Generate Certificate
          </Link>
          <Link to="/issuer/certificates" className="btn btn-secondary">
            Export / List
          </Link>
        </div>
      </header>

      <section className="stat-grid cert-mgmt-stats">
        <article className="stat-card">
          <p className="stat-label">Total issued</p>
          <p className="stat-value">{stats.total}</p>
          <span className="stat-sub">All time</span>
        </article>
        <article className="stat-card">
          <p className="stat-label">This month</p>
          <p className="stat-value">{stats.thisMonth}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Active</p>
          <p className="stat-value">{stats.active}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">QR verifications today</p>
          <p className="stat-value">{stats.verificationToday}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Revoked</p>
          <p className="stat-value">{stats.revoked}</p>
        </article>
      </section>

      <div className="cert-mgmt-split">
        <div className="cert-mgmt-preview">
          <h3>Certificate preview</h3>
          {previewCert ? (
            <CertificatePreview
              recipientName={previewCert.recipientName}
              programTitle={previewCert.title}
              issueDate={previewCert.issueDate}
              institutionName={institution.name}
              certificateId={previewCert.certificateId}
              compact
            />
          ) : (
            <p className="muted">Issue your first certificate to see a preview.</p>
          )}
        </div>
        <motionRecentTable recent={recent} setPreviewCert={setPreviewCert} />
      </div>
    </div>
  );
}

function motionRecentTable({ recent, setPreviewCert }) {
  return (
    <div className="card table-wrap cert-recent">
      <h3>Recent certificates</h3>
      <table>
        <thead>
          <tr>
            <th>ID & program</th>
            <th>Recipient</th>
            <th>Date</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {recent.map((c) => (
            <tr key={c._id} onClick={() => setPreviewCert(c)} className="row-click">
              <td>
                <strong>{c.certificateId}</strong>
                <br />
                <span className="muted small">{c.title}</span>
              </td>
              <td>{c.recipientName}</td>
              <td>{new Date(c.issueDate).toLocaleDateString()}</td>
              <td>
                <span className={`badge badge-${c.status}`}>{c.status}</span>
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                <DownloadCertificateButton certificateId={c.certificateId} role="issuer" className="link-btn" label="PDF" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {recent.length === 0 && <p className="empty">No certificates yet.</p>}
    </div>
  );
}