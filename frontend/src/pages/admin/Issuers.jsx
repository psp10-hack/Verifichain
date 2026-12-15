import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function Issuers() {
  const { token } = useAuth();
  const [institutions, setInstitutions] = useState([]);
  const [issuers, setIssuers] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: 'ChangeMe!123',
    institutionId: '',
    jobTitle: 'Certificate Issuer',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    api('/admin/institutions', { token }).then((d) => {
      setInstitutions(d.data.filter((i) => i.status === 'approved'));
    });
    api('/admin/issuers', { token })
      .then((d) => setIssuers(d.data))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, [token]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const issuer of issuers) {
      const inst = issuer.institutionId;
      const key = inst?._id || 'unassigned';
      const label = inst?.name || 'Unassigned';
      if (!map.has(key)) map.set(key, { label, status: inst?.status, issuers: [] });
      map.get(key).issuers.push(issuer);
    }
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [issuers]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api('/admin/issuers', { method: 'POST', body: form, token });
      setMessage('Issuer account created.');
      setForm((f) => ({ ...f, fullName: '', email: '' }));
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">Issuer management</h2>
        <p className="page-subtitle">Issuer accounts grouped by institution.</p>
      </div>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      {grouped.map((group) => (
        <section key={group.label} className="card admin-section-card">
          <header className="admin-group-head">
            <h3>{group.label}</h3>
            {group.status && <span className={`badge badge-${group.status}`}>{group.status}</span>}
            <span className="muted small">{group.issuers.length} issuer(s)</span>
          </header>
          <motionIssuerTable issuers={group.issuers} />
        </section>
      ))}
      {issuers.length === 0 && <p className="empty">No issuer accounts yet.</p>}

      <form className="form card admin-section-card" onSubmit={submit}>
        <h3>Create issuer</h3>
        <div className="form-row">
          <label>
            Full name
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
        </div>
        <label>
          Institution (approved only)
          <select
            value={form.institutionId}
            onChange={(e) => setForm({ ...form, institutionId: e.target.value })}
            required
          >
            <option value="">Select institution</option>
            {institutions.map((i) => (
              <option key={i._id} value={i._id}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Temporary password
          <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button type="submit" className="btn btn-primary">
          Create issuer
        </button>
      </form>
    </div>
  );
}

function motionIssuerTable({ issuers }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Job title</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {issuers.map((u) => (
            <tr key={u._id}>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>{u.jobTitle || '—'}</td>
              <td>{u.isActive === false ? 'No' : 'Yes'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}