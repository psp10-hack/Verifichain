import { useMemo, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const issuerEmailHint = searchParams.get('issuer') || '';

  const [email, setEmail] = useState(issuerEmailHint);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const issuerHint = useMemo(() => Boolean(issuerEmailHint), [issuerEmailHint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      const dest =
        location.state?.from ||
        (user.role === 'admin'
          ? '/admin'
          : user.role === 'issuer'
            ? '/issuer'
            : '/student');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motionTitleBlock title="Sign in" subtitle="Access your VerifiChain workspace">
      {issuerHint && (
        <p className="alert alert-success">
          After your institution is approved, sign in here with the email and password you chose on the home page.
        </p>
      )}
      <form className="form card form-narrow" onSubmit={handleSubmit}>
        {error && <p className="alert alert-error">{error}</p>}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="muted center">
          New student? <Link to="/register">Create a student account</Link>
        </p>
        <p className="muted center small">
          Institution issuer?{' '}
          <Link to="/#institution-register">Register on the home page</Link>
          {' · '}
          <Link to="/institution-status" state={{ email }}>
            Check approval status
          </Link>
        </p>
      </form>
    </motionTitleBlock>
  );
}

function motionTitleBlock({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}