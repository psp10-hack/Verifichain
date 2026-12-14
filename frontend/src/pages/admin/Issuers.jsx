import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function Issuers() {
  const { token } = useAuth();
  const [institutions, setInstitutions] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: 'ChangeMe!123',
    institutionId: '',
    jobTitle: 'Certificate Issuer',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/institutions', { token }).then((d) => {
      setInstitutions(d.data.filter((i) => i.status === 'approved'));
    });
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api('/admin/issuers', { method: 'POST', body: form, token });
      setMessage('Issuer account created.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-block">
      <h2 className="section-title">Issuer management</h2>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      <form className="form card" onSubmit={submit}>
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
          Institution
          <select
            value={form.institutionId}
            onChange={(e) => setForm({ ...form, institutionId: e.target.value })}
            required
          >
            <option value="">Select approved institution</option>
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