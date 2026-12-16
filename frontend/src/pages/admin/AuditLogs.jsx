import { useCallback, useEffect, useState } from 'react';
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
  'LOGIN_FAILED',
  'LOGIN_SUCCESS',
];

export default function AuditLogs() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [action, setAction] = useState('');
  const [view, setView] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    (overrides = {}) => {
      const params = new URLSearchParams();
      params.set('limit', '200');
      const searchQ = overrides.q !== undefined ? overrides.q : q;
      const actionFilter = overrides.action !== undefined ? overrides.action : action;
      const viewFilter = overrides.view !== undefined ? overrides.view : view;
      if (searchQ.trim()) params.set('q', searchQ.trim());
      if (viewFilter) params.set('view', viewFilter);
      else if (actionFilter.trim()) params.set('action', actionFilter.trim());

      setLoading(true);
      setError('');
      return api(`/admin/audit-logs?${params.toString()}`, { token })
        .then((d) => setItems(Array.isArray(d.data) ? d.data : []))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    },
    [token, q, action, view]
  );

  useEffect(() => {
    if (token) load({ q: '', action: '', view: '' });
  }, [token]);

  const applyPreset = (preset) => {
    if (preset === 'pending') {
      setAction('');
      setQ('');
      setView('pending');
      load({ action: '', q: '', view: 'pending' });
    } else if (preset === 'verification') {
      setView('');
      setQ('');
      setAction('VERIFICATION_REQUEST');
      load({ view: '', q: '', action: 'VERIFICATION_REQUEST' });
    } else {
      setView('');
      setAction('');
      setQ('');
      load({ view: '', action: '', q: '' });
    }
  };

  const onSubmitFilters = (e) => {
    e.preventDefault();
    if (action.trim()) setView('');
    load(action.trim() ? { view: '' } : {});
  };

  const activeLabel =
    view === 'pending'
      ? 'Pending approvals'
      : action.trim()
        ? `Action: ${action.trim()}`
        : q.trim()
          ? `Search: ${q.trim()}`
          : 'All events';

  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">Audit log</h2>
        <p className="page-subtitle">
          Filter by action (e.g. <code>verification_request</code>) or use presets. Showing: <strong>{activeLabel}</strong>
        </p>
      </div>
      {error && <p className="alert alert-error">{error}</p>}

      <form className="toolbar card admin-cert-toolbar" onSubmit={onSubmitFilters}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search certificate ID, action, IP…" />
        <input
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setView('');
          }}
          placeholder="Filter by action (e.g. VERIFICATION_REQUEST)"
          list="audit-action-suggestions"
        />
        <datalist id="audit-action-suggestions">
          {ACTION_HINTS.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
          {loading ? 'Loading…' : 'Apply filters'}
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

      {loading && items.length === 0 ? (
        <p className="muted">Loading audit events…</p>
      ) : (
        <AuditLogTable items={items} />
      )}
    </div>
  );
}

function AuditLogTable({ items }) {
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
                <span className={`audit-action-pill audit-action-${row.action.toLowerCase()}`}>{row.action}</span>
              </td>
              <td>
                {row.userId ? (
                  <>
                    <div>{row.userId.fullName || row.userId.email}</div>
                    <div className="muted small">{row.userId.role}</div>
                  </>
                ) : (
                  <span className="muted">System</span>
                )}
              </td>
              <td>{row.institutionId?.name || '—'}</td>
              <td>{row.certificateId ? <code>{row.certificateId}</code> : '—'}</td>
              <td className="audit-details">
                <AuditDetails details={row.details} action={row.action} />
              </td>
              <td>{row.ipAddress || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="empty">No audit events match your filters.</p>}
    </div>
  );
}

function AuditDetails({ details, action }) {
  if (!details || typeof details !== 'object' || !Object.keys(details).length) {
    return '—';
  }
  if (action === 'VERIFICATION_REQUEST' && details.outcome) {
    return (
      <span>
        Outcome: <strong>{details.outcome}</strong>
      </span>
    );
  }
  if (action === 'INSTITUTION_REGISTRATION_REQUEST' || action === 'ISSUER_REGISTRATION_REQUEST') {
    const parts = [];
    if (details.name) parts.push(details.name);
    if (details.issuerEmail) parts.push(details.issuerEmail);
    if (details.fullName) parts.push(details.fullName);
    if (parts.length) return parts.join(' · ');
  }
  return <span title={JSON.stringify(details)}>{JSON.stringify(details)}</span>;
}