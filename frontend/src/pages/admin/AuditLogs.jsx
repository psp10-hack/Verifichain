import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AuditLogs() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);

  useEffect(() => {
    api('/admin/audit-logs', { token }).then((d) => setItems(d.data));
  }, [token]);

  return (
    <div className="page-block">
      <h2 className="section-title">Audit log</h2>
      <p className="page-subtitle">Immutable record of security-relevant platform events</p>
      <motionTable items={items} />
    </div>
  );
}

function motionTable({ items }) {
  return (
    <motionTableInner items={items} />
  );
}

function motionTableInner({ items }) {
  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Action</th>
            <th>User</th>
            <th>Certificate</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row._id}>
              <td>{new Date(row.createdAt).toLocaleString()}</td>
              <td>{row.action}</td>
              <td>{row.userId?.email || '—'}</td>
              <td>{row.certificateId || '—'}</td>
              <td>{row.ipAddress || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}