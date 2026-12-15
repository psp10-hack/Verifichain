import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const ACTION_HINTS = [
  'VERIFICATION_REQUEST',
  'INSTITUTION_REGISTRATION_REQUEST',
  'ISSUER_REGISTRATION_REQUEST',
  'CERTIFICATE_ISSUED',
  'CERTIFICATE_REVOKED',
  'INSTITUTION_APPROVED',
  'ISSUER_APPROVED',
  'CERTIFICATE_DOWNLOAD',
];

export default function AuditLogs() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [action, setAction] = useState('');
  const [view, setView] = useState('');
  const [error, setError] = useState('');

  const load = (overrides = {}) => {
    const params = new URLSearchParams();
    params.set('limit', '200');
    const searchQ = overrides.q !== undefined ? overrides.q : q;
    const actionFilter = overrides.action !== undefined ? overrides.action : action;
    const viewFilter = overrides.view !== undefined ? overrides.view : view;
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (viewFilter) params.set('view', viewFilter);
    else if (actionFilter.trim()) params.set('action', actionFilter.trim());
    return api(`/admin/audit-logs?${params.toString()}`, { token })
      .then((d) => setItems(d.data))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, [token]);

  const applyPreset = (preset) => {
    if (preset === 'pending') {
      setAction('');
      setView('pending');
      load({ action: '', view: 'pending' });
    } else if (preset === 'verification') {
      setView('');
      setAction('verification_request');
      load({ view: '', action: 'verification_request' });
    } else {
      setView('');
      setAction('');
      setQ('');
      load({ view: '', action: '', q: '' });
    }
  };

  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">Audit log</h2>
        <p className="page-subtitle">Security and lifecycle events across the platform.</p>
      </div>
      {error && <p className="alert alert-error">{error}</p>}

      <form
        className="toolbar card admin-cert-toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          setView('');
          load();
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search certificate ID, action, IP…" />
        <input
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setView('');
          }}
          placeholder="Filter by action (e.g. verification_request)"
          list="audit-action-suggestions"
        />
        <datalist id="audit-action-suggestions">
          {ACTION_HINTS.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <button type="submit" className="btn btn-primary btn-sm">
          Apply filters
        </button>
      </form>

      <div className="actions-row audit-presets">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyPreset('pending')}>
          Pending approvals
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyPreset('verification')}>
          Verifications
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => applyPreset('clear')}>
          Clear filters
        </button>
      </div>

      <motionTable items={items} />
    </div>
  );
}

function motionTable({ items }) {
  return (
    <div className="card table-wrap audit-table-wrap">
      <table className="audit-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Action</th>
            <th>User</th>
            <th>Institution</th>
            <th>Certificate</th>
            <th>Details</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row._id}>
              <td className="audit-time">{new Date(row.createdAt).toLocaleString()}</td>
              <td>
                <span className="audit-action-pill">{row.action}</span>
              </td>
              <td>
                {row.userId ? (
                  <>
                    <div>{row.userId.fullName || row.userId.email}</div>
                    <div className="muted small">{row.userId.role}</div>
                  </>
                ) : (
                  '—'
                )}
              </td>
              <td>{row.institutionId?.name || '—'}</td>
              <td>
                {row.certificateId ? <code>{row.certificateId}</code> : '—'}
              </td>
              <td className="audit-details">{row.details ? JSON.stringify(row.details) : '—'}</td>
              <td>{row.ipAddress || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="empty">No audit events match your filters.</p>}
    </div>
  );
}