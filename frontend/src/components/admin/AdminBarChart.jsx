export default function AdminBarChart({ title, data = {}, emptyLabel = 'No data yet' }) {
  const entries = Object.entries(data).filter(([, v]) => v > 0);
  const max = Math.max(...entries.map(([, v]) => v), 1);

  return (
    <article className="admin-chart-card card">
      <h3 className="admin-chart-title">{title}</h3>
      {entries.length === 0 ? (
        <p className="muted small">{emptyLabel}</p>
      ) : (
        <ul className="admin-bar-list">
          {entries.map(([label, value]) => (
            <li key={label} className="admin-bar-row">
              <span className="admin-bar-label">{label}</span>
              <motionBarTrack value={value} max={max} />
              <span className="admin-bar-value">{value}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function motionBarTrack({ value, max }) {
  return (
    <div className="admin-bar-track" aria-hidden>
      <div className="admin-bar-fill" style={{ width: `${Math.round((value / max) * 100)}%` }} />
    </div>
  );
}