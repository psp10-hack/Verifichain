import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <motionErr title="Page not found" subtitle="The link may be outdated or mistyped.">
      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </motionErr>
  );
}

function motionErr({ title, subtitle, children }) {
  return (
    <div className="auth-page center">
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">{subtitle}</p>
      {children}
    </div>
  );
}