import { useState } from 'react';
import { Link } from 'react-router-dom';

const FLOWS = [
  {
    id: 'verify',
    title: 'Public verification',
    ui: 'Verify page — no login',
    method: 'GET',
    path: '/api/verify/:certificateId',
    collections: ['certificates (read)', 'institutions (read)', 'auditlogs (insert)'],
    backend: 'verifyController → verificationService → cryptoService (SHA-256)',
  },
  {
    id: 'login',
    title: 'Login',
    ui: 'Login → role dashboard',
    method: 'POST',
    path: '/api/auth/login',
    collections: ['admin_accounts', 'issuer_accounts', 'student_accounts (read)', 'auditlogs (insert)'],
    backend: 'authController — bcrypt.compare, JWT cookie/token',
  },
  {
    id: 'issue',
    title: 'Issue certificate',
    ui: 'Issuer → Issue certificate',
    method: 'POST',
    path: '/api/issuer/certificates',
    collections: ['certificates (insert)', 'auditlogs (insert)'],
    backend: 'issuerController — generate ID, integrityHash, QR',
  },
  {
    id: 'revoke',
    title: 'Revoke certificate',
    ui: 'Issuer → certificate → Revoke',
    method: 'POST',
    path: '/api/issuer/certificates/:id/revoke',
    collections: ['certificates (update)', 'auditlogs (insert)'],
    backend: 'issuerController — status revoked',
  },
];

const SAMPLE_IDS = ['VC-DEMO-VALID-001', 'VC-DEMO-REVOKED-001', 'VC-DEMO-EXPIRED-001'];

export default function DemoLab() {
  const [certId, setCertId] = useState('VC-DEMO-VALID-001');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeFlow, setActiveFlow] = useState(FLOWS[0]);

  const runHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setResponse({ url: '/api/health', status: res.status, body: data });
    } catch (e) {
      setResponse({ error: e.message });
    } finally {
      setLoading(false);
    }
  };

  const runVerify = async () => {
    setLoading(true);
    try {
      const path = `/api/verify/${encodeURIComponent(certId.trim())}`;
      const res = await fetch(path);
      const data = await res.json();
      setResponse({ url: path, status: res.status, body: data });
    } catch (e) {
      setResponse({ error: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motionDemoLab
      certId={certId}
      setCertId={setCertId}
      response={response}
      loading={loading}
      activeFlow={activeFlow}
      setActiveFlow={setActiveFlow}
      runHealth={runHealth}
      runVerify={runVerify}
    />
  );
}

function motionDemoLab({
  certId,
  setCertId,
  response,
  loading,
  activeFlow,
  setActiveFlow,
  runHealth,
  runVerify,
}) {
  return (
    <motionDemoLabInner
      certId={certId}
      setCertId={setCertId}
      response={response}
      loading={loading}
      activeFlow={activeFlow}
      setActiveFlow={setActiveFlow}
      runHealth={runHealth}
      runVerify={runVerify}
    />
  );
}

function motionDemoLabInner(props) {
  const { certId, setCertId, response, loading, activeFlow, setActiveFlow, runHealth, runVerify } = props;

  return (
    <motionDemoLabBody
      certId={certId}
      setCertId={setCertId}
      response={response}
      loading={loading}
      activeFlow={activeFlow}
      setActiveFlow={setActiveFlow}
      runHealth={runHealth}
      runVerify={runVerify}
    />
  );
}

function motionDemoLabBody({
  certId,
  setCertId,
  response,
  loading,
  activeFlow,
  setActiveFlow,
  runHealth,
  runVerify,
}) {
  return (
    <div className="demo-lab page-block">
      <p className="eyebrow">Presentation</p>
      <h1 className="page-title">Demo lab — API, MongoDB & UI</h1>
      <p className="page-subtitle">
        Use with <strong>MongoDB Compass</strong> (<code>mongodb://127.0.0.1:27017/verifichain</code>) and the{' '}
        <Link to="/verify">Verify</Link> page. Full script: <code>docs/DEMO_GUIDE.md</code>
      </p>

      <section className="card demo-arch">
        <h2 className="section-title">Three-tier flow</h2>
        <pre className="demo-pre">
{`Browser (React)  --HTTP JSON-->  Express (/api/*)  --Mongoose-->  MongoDB
     |                                  |
  /verify UI                    verifyController.js
                                certificates + auditlogs collections`}
        </pre>
      </section>

      <section className="demo-flows">
        <h2 className="section-title">Flows (click for detail)</h2>
        <motionDemoFlows activeFlow={activeFlow} setActiveFlow={setActiveFlow} />
      </section>

      <section className="card demo-detail">
        <h3>{activeFlow.title}</h3>
        <dl className="detail-grid">
          <dt>UI screen</dt>
          <dd>{activeFlow.ui}</dd>
          <dt>HTTP</dt>
          <dd>
            <code>
              {activeFlow.method} {activeFlow.path}
            </code>
          </dd>
          <dt>MongoDB</dt>
          <dd>{activeFlow.collections.join('; ')}</dd>
          <dt>Backend</dt>
          <dd>{activeFlow.backend}</dd>
        </dl>
      </section>

      <section className="card demo-live">
        <h2 className="section-title">Live API (same as Compass data)</h2>
        <p className="muted small">
          Vite proxies <code>/api</code> → port 43124. Open DevTools Network to see calls from the main app too.
        </p>
        <motionDemoLive
          certId={certId}
          setCertId={setCertId}
          loading={loading}
          runHealth={runHealth}
          runVerify={runVerify}
        />
        {response && (
          <pre className="demo-response">{JSON.stringify(response, null, 2)}</pre>
        )}
      </section>

      <section className="card">
        <h2 className="section-title">Compass checklist</h2>
        <ol>
          <li>Connect → database <code>verifichain</code></li>
          <li>
            <code>certificates</code> — find <code>certificateId</code> you verified
          </li>
          <li>
            <code>users</code> — show <code>passwordHash</code> after login demo
          </li>
          <li>
            <code>auditlogs</code> — refresh after verify / login
          </li>
        </ol>
      </section>
    </div>
  );
}

function motionDemoFlows({ activeFlow, setActiveFlow }) {
  return (
    <div className="demo-flow-buttons">
      {FLOWS.map((f) => (
        <button
          key={f.id}
          type="button"
          className={activeFlow.id === f.id ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
          onClick={() => setActiveFlow(f)}
        >
          {f.title}
        </button>
      ))}
    </div>
  );
}

function motionDemoLive({ certId, setCertId, loading, runHealth, runVerify }) {
  return (
    <div className="demo-live-row">
      <button type="button" className="btn btn-secondary" onClick={runHealth} disabled={loading}>
        GET /api/health
      </button>
      <div className="demo-verify-row">
        <select value={certId} onChange={(e) => setCertId(e.target.value)}>
          {SAMPLE_IDS.map((id) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary" onClick={runVerify} disabled={loading}>
          GET /api/verify/…
        </button>
      </div>
    </div>
  );
}