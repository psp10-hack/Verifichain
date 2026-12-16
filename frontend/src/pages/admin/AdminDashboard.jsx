import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Reveal from '../../components/cairn/Reveal';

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
  if (!stats) return <p className="muted page-loading">Loading platform data…</p>;

  const charts = stats.charts || {};
  const certTotal = stats.certificates || 0;
  const certActive = stats.activeCertificates || 0;

  return (
    <div className="page-block admin-dashboard">
      <header className="admin-dash-hero card">
        <div>
          <p className="vc-kicker">Admin</p>
          <h2 className="section-title vc-serif">Platform dashboard</h2>
          <p className="page-subtitle">
            Live counts and queues from your database — approve pending institutions and issuers below.
          </p>
        </div>
        <div className="actions-row">
          {(stats.pendingInstitutions || 0) > 0 && (
            <Link to="/admin/institutions" className="btn btn-primary">
              {stats.pendingInstitutions} pending institution(s)
            </Link>
          )}
          {(stats.pendingIssuerAccounts || 0) > 0 && (
            <Link to="/admin/issuers" className="btn btn-secondary">
              {stats.pendingIssuerAccounts} pending issuer(s)
            </Link>
          )}
        </div>
      </header>

      <section className="stat-grid admin-stat-grid">
        <Reveal delay={0}>
          <StatCard label="Institutions" value={stats.institutions} hint={`${stats.approvedInstitutions || 0} approved`} />
        </Reveal>
        <Reveal delay={50}>
          <StatCard label="Pending institutions" value={stats.pendingInstitutions} tone="warn" />
        </Reveal>
        <Reveal delay={100}>
          <StatCard label="Pending issuers" value={stats.pendingIssuerAccounts} tone="warn" />
        </Reveal>
        <Reveal delay={150}>
          <StatCard
            label="Certificates"
            value={certTotal}
            hint={`${certActive} active · ${stats.revokedCertificates || 0} revoked · ${stats.expiredCertificates || 0} expired`}
          />
        </Reveal>
        <Reveal delay={200}>
          <StatCard label="Verifications today" value={stats.verificationsToday} />
        </Reveal>
        <Reveal delay={250}>
          <StatCard label="Audit events (total)" value={stats.auditEvents} />
        </Reveal>
      </section>

      <section className="admin-dash-panels">
        <QueueCard
          title="Institutions awaiting approval"
          empty="No pending institution registrations."
          to="/admin/institutions"
          count={(stats.pendingInstitutionQueue || []).length}
        >
          {(stats.pendingInstitutionQueue || []).map((inst) => (
            <li key={inst._id} className="dash-queue-item">
              <ExportHeadline primary={inst.name} secondary={inst.contactEmail} />
              {inst.registeredByUserId && (
                <span className="muted small">
                  Issuer: {inst.registeredByUserId.fullName} ({inst.registeredByUserId.email})
                </span>
              )}
              <time className="muted small">{fmt(inst.createdAt)}</time>
            </li>
          ))}
        </QueueCard>

        <QueueCard
          title="Issuers awaiting approval"
          empty="No pending issuer accounts."
          to="/admin/issuers"
          count={(stats.pendingIssuerQueue || []).length}
        >
          {(stats.pendingIssuerQueue || []).map((u) => (
            <li key={u._id} className="dash-queue-item">
              <ExportHeadline primary={u.fullName} secondary={u.email} />
              <span className="muted small">{u.institutionId?.name || 'Unknown institution'}</span>
              <time className="muted small">{fmt(u.createdAt)}</time>
            </li>
          ))}
        </QueueCard>
      </section>

      <section className="admin-dash-panels">
        <DataTableCard
          title="Recent certificate issuance"
          empty="No certificates issued yet."
          hasRows={(stats.recentCertificates || []).length > 0}
        >
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Recipient</th>
                <th>Institution</th>
                <th>Status</th>
                <th>Issued</th>
              </tr>
            </thead>
            <tbody>
              {(stats.recentCertificates || []).map((c) => (
                <tr key={c._id}>
                  <td>
                    <code>{c.certificateId}</code>
                  </td>
                  <td>{c.title}</td>
                  <td>{c.recipientName}</td>
                  <td>{c.institutionId?.name || '—'}</td>
                  <td>
                    <span className={`badge badge-${c.status}`}>{c.status}</span>
                  </td>
                  <td className="audit-time">{fmt(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTableCard>

        <DataTableCard
          title="Recent verifications"
          empty="No verification attempts logged yet."
          hasRows={(stats.recentVerifications || []).length > 0}
        >
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Certificate ID</th>
                <th>Outcome</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {(stats.recentVerifications || []).map((row) => (
                <tr key={row._id}>
                  <td className="audit-time">{fmt(row.createdAt)}</td>
                  <td>{row.certificateId ? <code>{row.certificateId}</code> : '—'}</td>
                  <td>{row.details?.outcome || '—'}</td>
                  <td>{row.ipAddress || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTableCard>
      </section>

      <section className="card admin-summary-charts">
        <h3>Aggregate breakdown</h3>
        <div className="admin-mini-stats">
          <MiniStat label="Certs by status" data={charts.certificatesByStatus} />
          <MiniStat label="Institutions by status" data={charts.institutionsByStatus} />
          <MiniStat label="Issuance (6 mo.)" data={charts.certificatesByMonth} isMonth />
        </div>
        <p className="muted small">
          <Link to="/admin/audit">Audit log</Link> · <Link to="/admin/certificates">All certificates</Link>
        </p>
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

function QueueCard({ title, children, empty, to, count }) {
  return (
    <article className="card admin-queue-card">
      <header className="admin-group-head">
        <h3>{title}</h3>
        <Link to={to} className="btn btn-ghost btn-sm">
          Manage
        </Link>
      </header>
      {!count ? <p className="empty">{empty}</p> : <ul className="dash-queue">{children}</ul>}
    </article>
  );
}

function DataTableCard({ title, children, empty, hasRows }) {
  return (
    <article className="card admin-table-card">
      <h3>{title}</h3>
      {hasRows ? <div className="table-wrap">{children}</div> : <p className="empty">{empty}</p>}
    </article>
  );
}

function ExportHeadline({ primary, secondary }) {
  return (
    <div>
      <strong>{primary}</strong>
      <div className="muted small">{secondary}</div>
    </div>
  );
}

function MiniStat({ label, data, isMonth }) {
  if (!data || typeof data !== 'object') return null;
  const entries = Object.entries(data);
  if (!entries.length) return null;
  return (
    <motionDl label={label} entries={entries} isMonth={isMonth} />
  );
}

function motionDl({ label, entries, isMonth }) {
  return (
    <dl className="admin-mini-stat">
      <dt>{label}</dt>
      {entries.map(([k, v]) => (
        <div key={k} className="admin-mini-row">
          <dd>{isMonth ? k : k}</dd>
          <dd className="admin-mini-val">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}