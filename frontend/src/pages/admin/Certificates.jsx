import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AdminCertificates() {
  const { token } = useAuth();
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);

  const load = () => {
    const query = q ? `?q=${encodeURIComponent(q)}` : '';
    api(`/admin/certificates${query}`, { token }).then((d) => setItems(d.data));
  };

  useEffect(() => {
    load();
  }, [token]);

  return (
    <motionTitleBlock title="All certificates" subtitle="System-wide certificate records">
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID, name, or title" />
        <button type="submit" className="btn btn-secondary btn-sm">Search</button>
      </form>
      <motionList items={items} />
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

function motionList({ items }) {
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
              <td>
                <Link to={`/verify/${c.certificateId}`} className="link">
                  Verify
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="empty">No certificates match your search.</p>}
    </div>
  );
}