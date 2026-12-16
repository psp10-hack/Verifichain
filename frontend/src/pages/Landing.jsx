import { Link } from 'react-router-dom';
import Reveal from '../components/cairn/Reveal';
import VistaParallax from '../components/cairn/VistaParallax';
import InstitutionRegisterForm from '../components/InstitutionRegisterForm';

const HERO_IMG =
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&q=72&w=1600';

const LOGOS = ['NIT Demo', 'Global Skills', 'VerifiChain', 'EduTrust', 'Polytech', 'Skills+'];

export default function Landing() {
  return (
    <div className="vc-landing">
      <section className="vc-landing-hero vc-hero-enter">
        <div className="vc-hero-block">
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
        <div className="vc-hero-block">
          <VistaParallax src={HERO_IMG} alt="Ridgeline at dawn">
            <div className="vc-vista-overlay" />
            <div className="vc-float-card">
              <strong style={{ color: '#7eb8ff' }}>VERIFY</strong> VC-DEMO-VALID-001
              <br />
              Integrity match · National Institute of Technology Demo · Active
            </div>
          </VistaParallax>
        </div>
      </section>

      <div className="vc-marquee" aria-label="Partner institutions (demo)">
        <div className="vc-marquee-track">
          {[...LOGOS, ...LOGOS].map((name, i) => (
            <span key={`${name}-${i}`}>{name}</span>
          ))}
        </div>
      </div>

      <section className="vc-section">
        <div className="vc-section-inner">
          <Reveal>
            <p className="vc-kicker">Product</p>
            <h2 className="vc-display" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}>
              Built for issuance and audit.
            </h2>
          </Reveal>
          <div className="vc-feature-grid">
            <Reveal as="article" className="card" delay={0}>
              <h3>Issuer canvas</h3>
              <p className="muted">
                Custom events, college logos, live font preview, and PDF download with double border and QR
                plus certificate ID.
              </p>
            </Reveal>
            <Reveal as="article" className="card" delay={80}>
              <h3>Dual approval</h3>
              <p className="muted">
                Institutions and issuers stay in separate MongoDB collections; admins approve before anyone
                signs in.
              </p>
            </Reveal>
            <Reveal as="article" className="card" delay={160}>
              <h3>Public verify</h3>
              <p className="muted">
                Look up by ID, scan QR, or upload a PDF — SHA-256 integrity and full audit trail.
              </p>
            </Reveal>
          </div>
          <div className="vc-stat-row">
            <Reveal className="vc-stat" delay={0}>
              <strong>3</strong>
              <span>Account collections</span>
            </Reveal>
            <Reveal className="vc-stat" delay={60}>
              <strong>24/7</strong>
              <span>Verify API</span>
            </Reveal>
            <Reveal className="vc-stat" delay={120}>
              <strong>0</strong>
              <span>Login to verify</span>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="vc-section" style={{ background: 'var(--vc-soft)' }}>
        <Reveal className="vc-section-inner">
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
        </Reveal>
      </section>

      <section id="register" className="vc-section vc-register-wrap">
        <div className="vc-section-inner">
          <Reveal>
            <p className="vc-kicker">Institutions</p>
            <h2 className="vc-display" style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
              Register for approval
            </h2>
            <p className="vc-lead" style={{ marginBottom: '1.5rem' }}>
              This is sign-up, not sign-in — after approval you log in as an issuer with the email and password
              you choose here.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="card landing-register">
              <InstitutionRegisterForm />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}