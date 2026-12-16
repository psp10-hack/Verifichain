import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import PageIntro from '../components/cairn/PageIntro';

const ASIDE_IMG =
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=72&w=1200';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api('/auth/register', {
        method: 'POST',
        body: { fullName: form.fullName, email: form.email, password: form.password },
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vc-auth-split">
      <div className="vc-auth-split-main">
        <PageIntro
          kicker="Students"
          title="Create account"
          subtitle="Recipients use this login to view and download certificates linked to their email."
        />
        <form className="form card form-narrow" onSubmit={handleSubmit} style={{ marginTop: '1.25rem' }}>
          {error && <p className="alert alert-error">{error}</p>}
          {success && <p className="alert alert-success">Account created — redirecting to login…</p>}
          <label>
            Full name
            <input name="fullName" value={form.fullName} onChange={onChange} required />
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={onChange} required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              required
              minLength={8}
            />
          </label>
          <label>
            Confirm password
            <input name="confirm" type="password" value={form.confirm} onChange={onChange} required />
          </label>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating…' : 'Register'}
          </button>
          <p className="muted center">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
      <aside className="vc-auth-split-aside" aria-hidden="true">
        <div className="vc-vista">
          <img src={ASIDE_IMG} alt="" width={600} height={800} loading="lazy" />
          <div className="vc-vista-overlay" />
        </div>
      </aside>
    </div>
  );
}