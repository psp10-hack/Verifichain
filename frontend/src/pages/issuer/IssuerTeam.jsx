import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function IssuerTeam() {
  const { token } = useAuth();
  const [team, setTeam] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    jobTitle: 'Certificate Issuer',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () =>
    api('/issuer/team-issuers', { token })
      .then((d) => setTeam(d.data))
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await api('/issuer/team-issuers', { method: 'POST', body: form, token });
      setMessage(res.data?.message || 'Issuer submitted for approval.');
      setForm((f) => ({ ...f, fullName: '', email: '', password: '' }));
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">Issuer team</h2>
        <p className="page-subtitle">
          Request additional issuer accounts for your institution. Each new issuer must be approved by the platform
          admin before they can sign in.
        </p>
      </div>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Job title</th>
              <th>Approval</th>
              <th>Can sign in</th>
            </tr>
          </thead>
          <tbody>
            {team.map((u) => (
              <tr key={u._id}>
                <td>{u.fullName}</td>
                <td>{u.email}</td>
                <td>{u.jobTitle || '—'}</td>
                <td>
                  <span className={`badge badge-${u.issuerApprovalStatus || 'approved'}`}>
                    {u.issuerApprovalStatus || 'approved'}
                  </span>
                </td>
                <td>{u.isActive ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {team.length === 0 && <p className="empty">No issuer accounts listed yet.</p>}
      </div>

      <form className="form card" onSubmit={submit}>
        <h3>Request new issuer</h3>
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
        <motionPasswordRow form={form} setForm={setForm} />
        <button type="submit" className="btn btn-primary">
          Submit for admin approval
        </button>
      </form>
    </div>
  );
}

function motionPasswordRow({ form, setForm }) {
  return (
    <div className="form-row">
      <label>
        Temporary password
        <input
          type="password"
          minLength={8}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
      </label>
      <label>
        Job title
        <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
      </label>
    </div>
  );
}