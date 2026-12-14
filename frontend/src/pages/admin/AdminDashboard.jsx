import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/dashboard', { token })
      .then((d) => setStats(d.data))
      .catch((e) => setError(e.message));
  }, [token]);

  if (error) return <p className="alert alert-error">{error}</p>;
  if (!stats) return <p className="muted">Loading statistics…</p>;

  return (
    <motionTitleBlock title="Admin dashboard" subtitle="Platform-wide activity overview">
      <section className="stat-grid">
        <article className="stat-card">
          <p className="stat-label">Institutions</p>
          <p className="stat-value">{stats.institutions}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Pending approvals</p>
          <p className="stat-value">{stats.pendingInstitutions}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Users</p>
          <p className="stat-value">{stats.users}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Certificates</p>
          <p className="stat-value">{stats.certificates}</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Audit events</p>
          <p className="stat-value">{stats.auditEvents}</p>
        </article>
      </section>
    </motionTitleBlock>
  );
}

function motionTitleBlock({ title, subtitle, children }) {
  return (
    <div className="page-block">
      <div className="page-heading">
        <h2 className="section-title">{title}</h2>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}