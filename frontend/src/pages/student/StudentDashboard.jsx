import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';

export default function StudentDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');

  const load = () => {
    const query = q ? `?q=${encodeURIComponent(q)}` : '';
    api(`/student/certificates${query}`, { token }).then((d) => setData({ certificates: d.data }));
  };

  useEffect(() => {
    api('/student/dashboard', { token }).then((d) => setData(d.data));
  }, [token]);

  return (
    <div className="page-block">
      <h2 className="section-title">My certificates</h2>
      <p className="page-subtitle">
        {data ? `${data.count ?? data.certificates?.length ?? 0} credentials linked to your email` : 'Loading…'}
      </p>
      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or ID" />
        <button type="submit" className="btn btn-secondary btn-sm">
          Search
        </button>
      </form>
      <motionList certificates={data?.certificates || []} />
    </div>
  );
}

function motionCardActions({ cert }) {
  return (
    <div className="card-actions-row">
      <DownloadCertificateButton certificateId={cert.certificateId} role="student" />
      <Link to={`/student/certificates/${cert.certificateId}`} className="btn btn-secondary btn-sm">
        View details
      </Link>
    </div>
  );
}

function motionList({ certificates }) {
  return (
    <div className="cert-grid">
      {certificates.map((c) => (
        <article key={c._id} className="card cert-card">
          <h3>{c.title}</h3>
          <p className="muted">{c.institutionId?.name}</p>
          <p>
            <span className={`badge badge-${c.status}`}>{c.status}</span>
          </p>
          <motionCardActions cert={c} />
        </article>
      ))}
      {certificates.length === 0 && <p className="empty">No certificates are linked to your account yet.</p>}
    </div>
  );
}