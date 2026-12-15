import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function navClass({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link';
}

export function PublicLayout() {
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">VC</span>
          VerifiChain
        </Link>
        <nav className="nav">
          <NavLink to="/verify" className={navClass}>
            Verify
          </NavLink>
          <NavLink to="/demo" className={navClass}>
            Demo lab
          </NavLink>
          <a href="/#institution-register" className="nav-link">
            Register institution
          </a>
          <NavLink to="/login" className={navClass}>
            Sign in
          </NavLink>
          <Link to="/register" className="btn btn-primary btn-sm">
            Student sign up
          </Link>
        </nav>
      </header>
      <main id="main" className="main">
        <Outlet />
      </main>
      <footer className="footer">
        Centralized digital certificate issuance and verification — FSD academic project
      </footer>
    </div>
  );
}

export function AppLayout({ links }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="shell shell-app">
      <aside className="sidebar">
        <Link to="/" className="brand brand-sidebar">
          <span className="brand-mark">VC</span>
          VerifiChain
        </Link>
        <p className="role-pill">{user?.role}</p>
        <nav className="side-nav">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navClass} end={l.end}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="btn btn-ghost logout-btn" onClick={handleLogout}>
          Log out
        </button>
      </aside>
      <div className="app-main">
        <header className="app-top">
          <motionTitleBlock title="Workspace" subtitle={`Signed in as ${user?.fullName}`} />
        </header>
        <main id="main" className="main main-pad">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function motionTitleBlock({ title, subtitle }) {
  return (
    <div>
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">{subtitle}</p>
    </div>
  );
}