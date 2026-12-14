import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function IssuerDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api('/issuer/dashboard', { token }).then((d) => setData(d.data));
  }, [token]);

  if (!data) return <p className="muted">Loading issuer dashboard…</p>;

  return (
    <div className="page-block">
      <h2 className="section-title">{data.institution.name}</h2>
      <p className="page-subtitle">Institution certificate summary</p>
      <section className="stat-grid">
        <article className="stat-card">
          <p className="stat-label">Total issued</p>
          <p className="stat-value">{data.stats.total}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Active</p>
          <p className="stat-value">{data.stats.active}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Revoked</p>
          <p className="stat-value">{data.stats.revoked}</p>
        </article>
      </section>
      <Link to="/issuer/issue" className="btn btn-primary">
        Issue new certificate
      </Link>
    </div>
  );
}