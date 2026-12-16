import { Link } from 'react-router-dom';
import CairnMark from '../components/cairn/CairnMark';
import InstitutionRegisterForm from '../components/InstitutionRegisterForm';

const HERO_IMG =
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&q=72&w=1600';

export default function Landing() {
  return (
    <div className="vc-landing">
      <section className="vc-landing-hero">
        <div>
          <p className="vc-kicker">Secure credential platform</p>
          <h1 className="vc-display">
            Issue, verify, and trust
            <br />
            every certificate.
          </h1>
          <p className="vc-lead">
            VerifiChain gives approved institutions tamper-evident PDFs with embedded QR codes, student
            dashboards, and a public portal anyone can use — no account required to verify.
          </p>
          <div className="vc-hero-actions">
            <Link to="/verify" className="btn btn-primary">
              Verify a certificate
            </Link>
            <a href="#register" className="btn btn-secondary">
              Register institution
            </a>
            <Link to="/login" className="btn btn-secondary">
              Sign in
            </Link>
          </div>
        </div>
        <div className="vc-vista">
          <img src={HERO_IMG} alt="Ridgeline at dawn" width={800} height={600} loading="eager" />
          <div className="vc-vista-overlay" />
          <div className="vc-float-card">
            <strong style={{ color: '#7eb8ff' }}>VERIFY</strong> VC-DEMO-VALID-001
            <br />
            Integrity match · National Institute of Technology Demo · Active
          </div>
        </div>
      </section>

      <div className="vc-logo-strip" aria-label="Partner institutions (demo)">
        <span>NIT Demo</span>
        <span>Global Skills</span>
        <span>VerifiChain</span>
        <span>EduTrust</span>
        <span>Polytech</span>
      </div>

      <section className="vc-section">
        <div className="vc-section-inner">
          <p className="vc-kicker">Product</p>
          <h2 className="vc-display" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}>
            Built for issuance and audit.
          </h2>
          <div className="vc-feature-grid">
            <article className="card">
              <h3>Issuer canvas</h3>
              <p className="muted">
                Custom events, college logos, live font preview, and PDF download with double border and QR
                plus certificate ID.
              </p>
            </article>
            <article className="card">
              <h3>Dual approval</h3>
              <p className="muted">
                Institutions and issuers stay in separate MongoDB collections; admins approve before
                anyone signs in.
              </p>
            </article>
            <article className="card">
              <h3>Public verify</h3>
              <p className="muted">
                Look up by ID, scan QR, or upload a PDF — SHA-256 integrity and full audit trail.
              </p>
            </article>
          </div>
          <div className="vc-stat-row">
            <div className="vc-stat">
              <strong>3</strong>
              <span>Account collections</span>
            </div>
            <div className="vc-stat">
              <strong>24/7</strong>
              <span>Verify API</span>
            </div>
            <div className="vc-stat">
              <strong>0</strong>
              <span>Login to verify</span>
            </div>
          </div>
        </div>
      </section>

      <section className="vc-section" style={{ background: 'var(--vc-soft)' }}>
        <div className="vc-section-inner">
          <p className="vc-kicker">Flow</p>
          <h2 className="vc-display" style={{ fontSize: 'clamp(1.75rem, 3vw, 2rem)' }}>
            How it works
          </h2>
          <ol className="steps" style={{ marginTop: '1.5rem', maxWidth: '52ch' }}>
            <li>Register your institution below; an administrator approves it and your issuer account.</li>
            <li>Issuers create credentials with integrity hashes and optional branding.</li>
            <li>Students sign in to view, search, and download their PDFs.</li>
            <li>Employers verify on the public portal or via the REST API / Postman collection.</li>
          </ol>
          <p className="muted small" style={{ marginTop: '1.25rem' }}>
            Demo logins and viva notes: <Link to="/demo">Demo lab</Link> · Design reference:{' '}
            <Link to="/reference/cairn">Cairn landing</Link>
          </p>
        </div>
      </section>

      <section id="register" className="vc-section vc-register-wrap">
        <div className="vc-section-inner">
          <p className="vc-kicker">Institutions</p>
          <h2 className="vc-display" style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
            Register for approval
          </h2>
          <p className="vc-lead" style={{ marginBottom: '1.5rem' }}>
            This is sign-up, not sign-in — after approval you log in as an issuer with the email and password
            you choose here.
          </p>
          <div className="card landing-register">
            <InstitutionRegisterForm />
          </div>
        </div>
      </section>
    </div>
  );
}