import { Link } from 'react-router-dom';
import InstitutionRegisterForm from '../components/InstitutionRegisterForm';

export default function Landing() {
  return (
    <>
    <section className="hero-landing">
      <div className="hero-copy">
        <p className="eyebrow">Secure credential platform</p>
        <h1>Issue, store, and verify digital certificates with confidence</h1>
        <p className="lead">
          VerifiChain helps approved institutions issue tamper-evident certificates,
          gives recipients instant access, and lets anyone verify authenticity via ID or QR — no account needed.
        </p>
        <div className="hero-actions">
          <Link to="/verify" className="btn btn-primary">
            Verify a certificate
          </Link>
          <a href="#institution-register" className="btn btn-primary">
            Register institution
          </a>
          <Link to="/login" className="btn btn-secondary">
            Issuer sign in
          </Link>
        </div>
      </div>
      <div className="hero-panel card">
        <h2>How it works</h2>
        <ol className="steps">
          <li>Register on this page; an administrator approves your institution.</li>
          <li>Authorized issuers create certificates with SHA-256 integrity hashes.</li>
          <li>Recipients view and download PDFs from their dashboard.</li>
          <li>Employers scan the QR code or enter the certificate ID on the public portal.</li>
        </ol>
        <p className="muted small">
          Demo credentials are in the README. For viva: open <Link to="/demo">Demo lab</Link> with MongoDB Compass.
        </p>
      </div>
    </section>
    <section className="landing-register card">
      <InstitutionRegisterForm />
    </section>
    </>
  );
}