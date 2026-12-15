import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';

export default function AdminCertificates() {
  const { token } = useAuth();
  const [q, setQ] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [institutions, setInstitutions] = useState([]);
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [groupedView, setGroupedView] = useState(true);

  const load = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (institutionId) params.set('institutionId', institutionId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return api(`/admin/certificates${query}`, { token }).then((d) => setItems(d.data));
  };

  useEffect(() => {
    api('/admin/institutions', { token }).then((d) => setInstitutions(d.data));
    load();
  }, [token]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const c of items) {
      const name = c.institutionId?.name || 'Unknown institution';
      if (!map.has(name)) map.set(name, []);
      map.get(name).push(c);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  const revoke = async (certificateId) => {
    const id = certificateId.toUpperCase();
    const reason = window.prompt(`Reason to revoke ${id}:`, 'Revoked by administrator');
    if (!reason) return;
    setMessage('');
    setError('');
    try {
      await api(`/admin/certificates/${encodeURIComponent(id)}/revoke`, {
        method: 'POST',
        body: { reason },
        token,
      });
      setMessage(`Revoked ${id}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">All certificates</h2>
        <p className="page-subtitle">Search by certificate ID, recipient, title, or institution name.</p>
      </div>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <form
        className="toolbar card admin-cert-toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          load().catch((err) => setError(err.message));
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search ID, recipient, title, or institution name…"
        />
        <select value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} aria-label="Institution">
          <option value="">All institutions</option>
          {institutions.map((i) => (
            <option key={i._id} value={i._id}>
              {i.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary btn-sm">
          Search
        </button>
        <label className="admin-toggle">
          <input type="checkbox" checked={groupedView} onChange={(e) => setGroupedView(e.target.checked)} />
          Group by institution
        </label>
      </form>

      {groupedView
        ? grouped.map(([instName, certs]) => (
            <section key={instName} className="card admin-section-card">
              <header className="admin-group-head">
                <h3>{instName}</h3>
                <span className="muted small">{certs.length} certificate(s)</span>
              </header>
              <CertificateTable items={certs} onRevoke={revoke} />
            </section>
          ))
        : (
            <CertificateTable items={items} onRevoke={revoke} />
          )}

      {items.length === 0 && <p className="empty">No certificates match your search.</p>}
    </div>
  );
}

function CertificateTable({ items, onRevoke }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Recipient</th>
            <th>Title</th>
            <th>Institution</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c._id}>
              <td><code className="cert-id-cell">{c.certificateId}</code></td>
              <td>{c.recipientName}</td>
              <td>{c.title}</td>
              <td>{c.institutionId?.name}</td>
              <td>
                <span className={`badge badge-${c.status}`}>{c.status}</span>
              </td>
              <td className="table-actions">
                <DownloadCertificateButton certificateId={c.certificateId} role="admin" className="link-btn" label="PDF" />
                <Link to={`/verify/${encodeURIComponent(c.certificateId)}`} className="link">
                  Verify
                </Link>
                {c.status !== 'revoked' && (
                  <button type="button" className="link link-danger" onClick={() => onRevoke(c.certificateId)}>
                    Revoke
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}