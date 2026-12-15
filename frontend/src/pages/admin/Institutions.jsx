import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function Institutions() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: '',
    contactEmail: '',
    registrationNumber: '',
    address: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = () =>
    api('/admin/institutions', { token })
      .then((d) => setItems(d.data))
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [token]);

  const register = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api('/admin/institutions', { method: 'POST', body: form, token });
      setForm({ name: '', contactEmail: '', registrationNumber: '', address: '' });
      setMessage('Institution registered. It starts as pending until you approve it below.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setStatus = async (id, status, statusReason = '') => {
    setError('');
    try {
      await api(`/admin/institutions/${id}/status`, {
        method: 'PATCH',
        body: { status, statusReason },
        token,
      });
      setMessage(`Institution marked as ${status}.`);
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
        <h2 className="section-title">Institution management</h2>
        <p className="page-subtitle">
          Institutions can also register from the home page with an issuer account — approve them here when ready.
        </p>
      </div>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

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
                  <td><strong>{inst.name}</strong></td>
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
      </section>

      <form className="form card admin-section-card" onSubmit={register}>
        <h3>Register institution (admin-only, no login)</h3>
        <p className="muted small">For self-service signup with an issuer login, use the form on the public home page.</p>
        <div className="form-row">
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Contact email
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              required
            />
          </label>
        </div>
        <motionOptionalFields form={form} setForm={setForm} />
        <button type="submit" className="btn btn-primary">
          Save institution
        </button>
      </form>
    </div>
  );
}

function motionOptionalFields({ form, setForm }) {
  return (
    <div className="form-row">
      <label>
        Registration number
        <input
          value={form.registrationNumber}
          onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
        />
      </label>
      <label>
        Address
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </label>
    </div>
  );
}