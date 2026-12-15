import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import AdminBarChart from '../../components/admin/AdminBarChart';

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
  if (!stats) return <p className="muted page-loading">Loading platform statistics…</p>;

  const charts = stats.charts || {};

  return (
    <div className="page-block admin-dashboard">
      <header className="admin-dash-hero card">
        <div>
          <h2 className="section-title">Platform dashboard</h2>
          <p className="page-subtitle">Real-time overview of institutions, issuers, credentials, and audit activity.</p>
        </div>
        {stats.pendingInstitutions > 0 && (
          <Link to="/admin/institutions" className="btn btn-primary">
            {stats.pendingInstitutions} institution(s) awaiting approval
          </Link>
        )}
      </header>

      <section className="stat-grid admin-stat-grid">
        <StatCard label="Institutions" value={stats.institutions} hint={`${stats.approvedInstitutions || 0} approved`} />
        <StatCard label="Pending approval" value={stats.pendingInstitutions} tone="warn" />
        <StatCard label="Certificates" value={stats.certificates} hint={`${stats.activeCertificates || 0} active`} />
        <StatCard label="Issuers" value={stats.issuerAccounts} />
        <StatCard label="Students" value={stats.studentAccounts} />
        <StatCard label="Audit events" value={stats.auditEvents} />
      </section>

      <section className="admin-chart-grid">
        <AdminBarChart title="Certificates by status" data={charts.certificatesByStatus} />
        <AdminBarChart title="Institutions by status" data={charts.institutionsByStatus} />
        <AdminBarChart title="Users by role" data={charts.usersByRole} />
        <AdminBarChart title="Issuance trend (last 6 months)" data={charts.certificatesByMonth} />
        <AdminBarChart title="Top audit actions" data={charts.topAuditActions} />
      </section>

      <section className="admin-quick-links card">
        <h3>Quick links</h3>
        <div className="actions-row">
          <Link to="/admin/institutions" className="btn btn-secondary btn-sm">
            Manage institutions
          </Link>
          <Link to="/admin/issuers" className="btn btn-secondary btn-sm">
            Issuer accounts
          </Link>
          <Link to="/admin/certificates" className="btn btn-secondary btn-sm">
            All certificates
          </Link>
          <Link to="/admin/audit" className="btn btn-secondary btn-sm">
            Audit log
          </Link>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, hint, tone }) {
  return (
    <article className={`stat-card admin-stat-card ${tone || ''}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {hint && <p className="stat-hint muted small">{hint}</p>}
    </article>
  );
}