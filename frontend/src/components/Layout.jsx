import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useScrolledNav } from '../hooks/useScrolledNav';
import CairnMark from './cairn/CairnMark';
import PageIntro from './cairn/PageIntro';

function navClass({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link';
}

export function PublicLayout() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const scrolled = useScrolledNav();

  return (
    <div className="shell">
      <header className={`topbar${scrolled ? ' is-scrolled' : ''}`}>
        <Link to="/" className="brand">
          <CairnMark size={26} />
          VerifiChain
        </Link>
        <nav className="nav">
          <NavLink to="/verify" className={navClass}>
            Verify
          </NavLink>
          <NavLink to="/demo" className={navClass}>
            Demo lab
          </NavLink>
          <a href="/#register" className="nav-link">
            Register
          </a>
          <NavLink to="/login" className={navClass}>
            Sign in
          </NavLink>
          <Link to="/register" className="btn btn-primary btn-sm">
            Student sign up
          </Link>
        </nav>
      </header>
      <main id="main" className={isLanding ? 'main main--flush' : 'main main--content'}>
        <Outlet />
      </main>
      <footer className="footer">
        VerifiChain — centralized digital certificate issuance & verification · FSD project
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
          <CairnMark size={24} />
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
          <PageIntro title="Workspace" subtitle={`Signed in as ${user?.fullName}`} />
        </header>
        <main id="main" className="main main-pad">
          <Outlet />
        </main>
      </div>
    </div>
  );
}