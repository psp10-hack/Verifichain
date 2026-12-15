import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';

export default function IssuerCertificates() {
  const { token } = useAuth();
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');

  const load = () => {
    const query = q ? `?q=${encodeURIComponent(q)}` : '';
    api(`/issuer/certificates${query}`, { token }).then((d) => setItems(d.data));
  };

  useEffect(() => {
    load();
  }, [token]);

  const quickRevoke = async (certificateId) => {
    const id = certificateId.toUpperCase();
    if (!window.confirm(`Revoke ${id}?`)) return;
    try {
      await api(`/issuer/certificates/${encodeURIComponent(id)}/revoke`, {
        method: 'POST',
        body: { reason: 'Revoked from certificate list' },
        token,
      });
      setMessage(`Revoked ${id}`);
      load();
    } catch (err) {
      window.alert(err.message || 'Revoke failed');
    }
  };

  return (
    <div className="page-block">
      <h2 className="section-title">Certificates issued by your institution</h2>
      {message && <p className="alert alert-success">{message}</p>}
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter certificates" />
        <button type="submit" className="btn btn-secondary btn-sm">Apply</button>
      </form>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Recipient</th>
              <th>Title</th>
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
                <td>{c.status}</td>
                <td className="table-actions">
                  <DownloadCertificateButton certificateId={c.certificateId} role="issuer" className="link-btn" label="Download PDF" />
                  <Link to={`/issuer/certificates/${encodeURIComponent(c.certificateId)}`}>Details</Link>
                  {c.status !== 'revoked' && (
                    <button type="button" className="link link-danger" onClick={() => quickRevoke(c.certificateId)}>
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="empty">No certificates yet.</p>}
      </div>
    </div>
  );
}