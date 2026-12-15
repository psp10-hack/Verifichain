import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';

export default function AdminCertificates() {
  const { token } = useAuth();
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    const query = q ? `?q=${encodeURIComponent(q)}` : '';
    api(`/admin/certificates${query}`, { token }).then((d) => setItems(d.data));
  };

  useEffect(() => {
    load();
  }, [token]);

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
    <motionTitleBlock title="All certificates" subtitle="System-wide certificate records">
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID, name, or title" />
        <button type="submit" className="btn btn-secondary btn-sm">Search</button>
      </form>
      <motionList items={items} onRevoke={revoke} />
    </motionTitleBlock>
  );
}

function motionTitleBlock({ title, subtitle, children }) {
  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">{title}</h2>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function motionList({ items, onRevoke }) {
  return (
    <div className="card table-wrap">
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
              <td>{c.certificateId}</td>
              <td>{c.recipientName}</td>
              <td>{c.title}</td>
              <td>{c.institutionId?.name}</td>
              <td>{c.status}</td>
              <td className="table-actions">
                <DownloadCertificateButton certificateId={c.certificateId} role="admin" className="link-btn" label="Download PDF" />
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
      {items.length === 0 && <p className="empty">No certificates match your search.</p>}
    </div>
  );
}