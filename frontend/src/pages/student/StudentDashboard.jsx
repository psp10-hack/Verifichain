import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';

function escapeForDisplay(q) {
  return q.trim();
}

export default function StudentDashboard() {
  const { token } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [count, setCount] = useState(0);
  const [q, setQ] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    (searchQuery = '') => {
      setError('');
      setLoading(true);
      const trimmed = escapeForDisplay(searchQuery);
      const query = trimmed ? `?q=${encodeURIComponent(trimmed)}` : '';
      return api(`/student/certificates${query}`, { token })
        .then((d) => {
          const list = d.data || [];
          setCertificates(list);
          setCount(list.length);
          setSearched(Boolean(trimmed));
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    },
    [token]
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="page-block">
      <h2 className="section-title">My certificates</h2>
      <p className="page-subtitle">
        {loading ? 'Loading…' : `${count} credential(s) linked to your student email`}
      </p>
      {error && <p className="alert alert-error">{error}</p>}

      <form
        className="toolbar card admin-cert-toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          load(q);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by certificate ID, title, program, or your name on cert…"
          aria-label="Search certificates"
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Search
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setQ('');
            setSearched(false);
            load('');
          }}
        >
          Clear
        </button>
      </form>

      <StudentCertificateList certificates={certificates} searched={searched} searchQuery={q.trim()} />
    </div>
  );
}

function StudentCertificateList({ certificates, searched, searchQuery }) {
  return (
    <div className="cert-grid">
      {certificates.map((c) => (
        <article key={c._id} className="card cert-card">
          <h3>{c.title}</h3>
          <p className="muted">{c.institutionId?.name}</p>
          <p>
            <code className="small">{c.certificateId}</code>
          </p>
          <p>
            <span className={`badge badge-${c.status}`}>{c.status}</span>
          </p>
          <StudentCardActions cert={c} />
        </article>
      ))}
      {certificates.length === 0 && (
        <p className="empty">
          {searched
            ? `No certificates match “${searchQuery}”. Try part of the ID (e.g. VC-DEMO-VALID-001).`
            : 'No certificates are linked to your account yet. Ask your institution to issue using your student login email.'}
        </p>
      )}
    </div>
  );
}

function StudentCardActions({ cert }) {
  return (
    <div className="card-actions-row">
      <DownloadCertificateButton certificateId={cert.certificateId} role="student" />
      <Link to={`/student/certificates/${cert.certificateId}`} className="btn btn-secondary btn-sm">
        View details
      </Link>
    </div>
  );
}