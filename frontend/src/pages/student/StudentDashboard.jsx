import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';

export default function StudentDashboard() {
  const { token } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [totalLinked, setTotalLinked] = useState(null);
  const [q, setQ] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshDashboard = async () => {
    const dash = await api('/student/dashboard', { token });
    const all = dash.data?.certificates || [];
    setTotalLinked(dash.data?.count ?? all.length);
    return all;
  };

  const loadCertificates = async (searchQuery = '') => {
    setError('');
    setLoading(true);
    const trimmed = searchQuery.trim();
    try {
      if (!trimmed) {
        const all = await refreshDashboard();
        setCertificates(all);
        setSearched(false);
      } else {
        const params = new URLSearchParams({ q: trimmed });
        const res = await api(`/student/certificates?${params.toString()}`, { token });
        setCertificates(Array.isArray(res.data) ? res.data : []);
        setSearched(true);
        if (totalLinked === null) {
          const dash = await api('/student/dashboard', { token });
          setTotalLinked(dash.data?.count ?? 0);
        }
      }
    } catch (e) {
      setError(e.message);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates('');
  }, [token]);

  const subtitle =
    totalLinked === null
      ? 'Loading…'
      : searched
        ? `${certificates.length} match(es) · ${totalLinked} total linked to your email`
        : `${totalLinked} credential(s) linked to your email`;

  return (
    <div className="page-block student-dashboard">
      <p className="vc-kicker">Student</p>
      <h2 className="section-title vc-serif">My certificates</h2>
      <p className="page-subtitle">{loading && !searched ? 'Loading…' : subtitle}</p>
      {error && <p className="alert alert-error">{error}</p>}

      <form
        className="toolbar card admin-cert-toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          loadCertificates(q);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by certificate ID, title, or program…"
          aria-label="Search certificates"
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
          Search
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={loading}
          onClick={() => {
            setQ('');
            loadCertificates('');
          }}
        >
          Show all
        </button>
      </form>

      {!loading && certificates.length === 0 && (
        <p className="alert alert-warn student-empty-hint">
          {searched
            ? `No certificates match “${q.trim()}”. Try the full ID (e.g. VC-…), or click Show all.`
            : 'No certificates are linked to your login email yet. Ask your institution to issue using the same email you use here.'}
        </p>
      )}

      {certificates.length > 0 && (
        <section className="card table-wrap student-cert-table-wrap">
          <table className="student-cert-table">
            <thead>
              <tr>
                <th>Certificate ID</th>
                <th>Title</th>
                <th>Institution</th>
                <th>Status</th>
                <th>Issued</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((c) => (
                <tr key={c.certificateId || c._id}>
                  <td>
                    <code className="cert-id-cell">{c.certificateId}</code>
                  </td>
                  <td>{c.title}</td>
                  <td>{c.institutionId?.name || '—'}</td>
                  <td>
                    <span className={`badge badge-${c.status}`}>{c.status}</span>
                  </td>
                  <td>{c.issueDate ? new Date(c.issueDate).toLocaleDateString() : '—'}</td>
                  <td className="table-actions">
                    <DownloadCertificateButton
                      certificateId={c.certificateId}
                      role="student"
                      className="btn btn-secondary btn-sm"
                    />
                    <Link
                      to={`/student/certificates/${encodeURIComponent(c.certificateId)}`}
                      className="btn btn-primary btn-sm"
                    >
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {certificates.length > 0 && (
        <div className="cert-grid student-cert-grid">
          {certificates.map((c) => (
            <article key={`card-${c.certificateId}`} className="card cert-card">
              <h3>{c.title}</h3>
              <p className="muted">{c.institutionId?.name}</p>
              <p>
                <code className="small">{c.certificateId}</code>
              </p>
              <p>
                <span className={`badge badge-${c.status}`}>{c.status}</span>
              </p>
              <div className="card-actions-row">
                <DownloadCertificateButton certificateId={c.certificateId} role="student" />
                <Link to={`/student/certificates/${encodeURIComponent(c.certificateId)}`} className="btn btn-secondary btn-sm">
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}