import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function Institutions() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');

  const load = () =>
    api('/admin/institutions', { token })
      .then((d) => setItems(d.data))
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [token]);

  const pendingItems = useMemo(() => items.filter((i) => i.status === 'pending'), [items]);

  const setStatus = async (id, status, statusReason = '') => {
    setError('');
    try {
      await api(`/admin/institutions/${id}/status`, {
        method: 'PATCH',
        body: { status, statusReason },
        token,
      });
      setMessage(
        status === 'approved'
          ? 'Institution approved. The primary issuer can sign in now.'
          : `Institution marked as ${status}.`
      );
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered =
    statusFilter === 'all' ? items : items.filter((i) => i.status === statusFilter);

  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">Institution approvals</h2>
        <p className="page-subtitle">
          New institutions register on the public home page (sign-up + institution details). Review credentials here,
          then approve to enable issuer login.
        </p>
      </div>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      {pendingItems.length > 0 && (
        <section className="admin-pending-institutions">
          <h3 className="section-title">Awaiting approval ({pendingItems.length})</h3>
          {pendingItems.map((inst) => (
            <article key={inst._id} className="card admin-pending-inst-card">
              <header className="admin-group-head">
                <h4>{inst.name}</h4>
                <span className="badge badge-pending">pending</span>
              </header>
              <dl className="detail-dl pending-inst-dl">
                <dt>Contact email</dt>
                <dd>{inst.contactEmail}</dd>
                <dt>Registration #</dt>
                <dd>{inst.registrationNumber || '—'}</dd>
                <dt>Address</dt>
                <dd>{inst.address || '—'}</dd>
                <dt>Website</dt>
                <dd>{inst.website || '—'}</dd>
                {inst.registeredByUserId ? (
                  <>
                    <dt>Issuer (login)</dt>
                    <dd>
                      {inst.registeredByUserId.fullName} · <code>{inst.registeredByUserId.email}</code>
                    </dd>
                    <dt>Job title</dt>
                    <dd>{inst.registeredByUserId.jobTitle || '—'}</dd>
                    <dt>Issuer approval</dt>
                    <dd>
                      <span className="badge badge-pending">{inst.registeredByUserId.issuerApprovalStatus}</span>
                    </dd>
                  </>
                ) : (
                  <dd className="muted">No issuer account linked — was this created outside the home page flow?</dd>
                )}
              </dl>
              <div className="table-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus(inst._id, 'approved')}>
                  Approve institution &amp; issuer
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setStatus(inst._id, 'rejected', 'Rejected by administrator')}
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="card admin-section-card">
        <div className="admin-section-head">
          <h3>All institutions ({items.length})</h3>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter status">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <motionInstitutionTable filtered={filtered} setStatus={setStatus} />
      </section>
    </div>
  );
}

function motionInstitutionTable({ filtered, setStatus }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Contact</th>
            <th>Registration #</th>
            <th>Primary issuer</th>
            <th>Status</th>
            <th>Admin actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((inst) => (
            <tr key={inst._id} className={inst.status === 'pending' ? 'row-pending' : ''}>
              <td>
                <strong>{inst.name}</strong>
              </td>
              <td>{inst.contactEmail}</td>
              <td>{inst.registrationNumber || '—'}</td>
              <td>
                {inst.registeredByUserId ? (
                  <>
                    <div>{inst.registeredByUserId.fullName}</div>
                    <code className="small">{inst.registeredByUserId.email}</code>
                  </>
                ) : (
                  '—'
                )}
              </td>
              <td>
                <span className={`badge badge-${inst.status}`}>{inst.status}</span>
              </td>
              <td className="table-actions">
                {inst.status === 'pending' && (
                  <>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus(inst._id, 'approved')}>
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setStatus(inst._id, 'rejected', 'Rejected by administrator')}
                    >
                      Reject
                    </button>
                  </>
                )}
                {inst.status === 'approved' && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus(inst._id, 'suspended', 'Suspended')}>
                    Suspend
                  </button>
                )}
                {inst.status === 'suspended' && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus(inst._id, 'approved')}>
                    Reinstate
                  </button>
                )}
                {inst.status === 'rejected' && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStatus(inst._id, 'pending')}>
                    Reopen as pending
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && <p className="empty">No institutions match this filter.</p>}
    </div>
  );
}