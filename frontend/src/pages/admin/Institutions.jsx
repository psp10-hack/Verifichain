import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const STATUSES = ['pending', 'approved', 'rejected', 'suspended'];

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
      setMessage('Institution registered (pending approval unless you approve below).');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setStatus = async (id, status) => {
    const statusReason = status === 'rejected' ? 'Does not meet criteria' : '';
    await api(`/admin/institutions/${id}/status`, {
      method: 'PATCH',
      body: { status, statusReason },
      token,
    });
    load();
  };

  return (
    <div className="page-block">
      <h2 className="section-title">Institution management</h2>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <form className="form card" onSubmit={register}>
        <h3>Register institution</h3>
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
        <button type="submit" className="btn btn-primary">
          Save institution
        </button>
      </form>

      <motionTable items={items} onStatus={setStatus} />
    </div>
  );
}

function motionTable({ items, onStatus }) {
  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((inst) => (
            <tr key={inst._id}>
              <td>{inst.name}</td>
              <td>{inst.contactEmail}</td>
              <td>
                <span className={`badge badge-${inst.status}`}>{inst.status}</span>
              </td>
              <td className="actions">
                {STATUSES.filter((s) => s !== inst.status).map((s) => (
                  <button key={s} type="button" className="btn btn-ghost btn-sm" onClick={() => onStatus(inst._id, s)}>
                    Mark {s}
                  </button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="empty">No institutions yet.</p>}
    </div>
  );
}