import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';
import { useAuth } from '../../context/AuthContext';
import CertificatePreview from '../../components/CertificatePreview';

export default function IssueCertificate() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [options, setOptions] = useState({ events: [], fontStyles: [] });
  const [form, setForm] = useState({
    eventCourse: '',
    recipientName: '',
    recipientEmail: '',
    mobile: '',
    issueDate: new Date().toISOString().slice(0, 10),
    fontStyle: 'Playfair Display',
    title: '',
    expiryDate: '',
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api('/issuer/certificate-options', { token })
      .then((d) => setOptions(d.data))
      .catch(() =>
        setOptions({
          events: ['AI Learning Program', 'Full Stack Development (FSD) Capstone'],
          fontStyles: ['Playfair Display', 'Georgia', 'Helvetica'],
        })
      );
  }, [token]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
      const next = { ...f, [name]: value };
      if (name === 'eventCourse' && !f.title) next.title = value;
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const body = {
        recipientName: form.recipientName.trim(),
        recipientEmail: form.recipientEmail.trim(),
        mobile: form.mobile.replace(/\s/g, ''),
        eventCourse: form.eventCourse,
        title: form.title || form.eventCourse,
        courseInfo: form.eventCourse,
        fontStyle: form.fontStyle,
        issueDate: form.issueDate,
        expiryDate: form.expiryDate || undefined,
      };
      const data = await api('/issuer/certificates', { method: 'POST', body, token });
      setResult(data.data);
    } catch (err) {
      setError(err.message || 'Could not issue certificate. Log in as an approved institution issuer.');
    } finally {
      setLoading(false);
    }
  };

  const previewTitle = form.title || form.eventCourse || 'Your Program';

  if (result) {
    const c = result.certificate;
    return (
      <IssueSuccess
        cert={c}
        qr={result.qrCodeDataUrl}
        verifyUrl={result.verifyUrl}
        onList={() => navigate('/issuer/certificates')}
      />
    );
  }

  return (
    <div className="issue-page">
      <div className="issue-hero">
        <h1>Create Your Certificate</h1>
        <p>Generate professional, tamper-proof credentials with QR verification — issued by your institution.</p>
      </div>
      <div className="issue-layout">
        <form className="issue-form-card" onSubmit={submit}>
          <header className="issue-form-head">
            <span className="issue-icon">✉</span>
            <div>
              <h2>Certificate Details</h2>
              <p>Fill in recipient information to generate the credential.</p>
            </div>
          </header>
          {error && <p className="alert alert-error">{error}</p>}
          {!user?.institutionId && (
            <p className="alert alert-error">
              You must log in as an <strong>issuer</strong> linked to an <strong>approved</strong> institution (
              <code>issuer@nitdemo.edu</code>).
            </p>
          )}
          <label>
            Select Event / Course <span className="req">*</span>
            <select name="eventCourse" value={form.eventCourse} onChange={onChange} required>
              <option value="">Choose an event…</option>
              {options.events.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
          </label>
          <label>
            Full Name <span className="req">*</span>
            <input name="recipientName" value={form.recipientName} onChange={onChange} placeholder="Enter full name" required />
          </label>
          <label>
            Email Address <span className="req">*</span>
            <input
              name="recipientEmail"
              type="email"
              value={form.recipientEmail}
              onChange={onChange}
              placeholder="your.email@example.com"
              required
            />
          </label>
          <label>
            Mobile Number <span className="req">*</span>
            <input
              name="mobile"
              value={form.mobile}
              onChange={onChange}
              placeholder="1234567890"
              pattern="\d{10}"
              required
            />
            <span className="hint">10-digit mobile number</span>
          </label>
          <div className="issue-date-row">
            <label>
              Issue date <span className="req">*</span>
              <input name="issueDate" type="date" value={form.issueDate} onChange={onChange} required />
            </label>
            <label>
              Expiry date
              <input
                name="expiryDate"
                type="date"
                value={form.expiryDate}
                onChange={onChange}
                min={form.issueDate || undefined}
              />
              <span className="hint">Optional. After this date the certificate auto-expires (invalid on Verify).</span>
            </label>
          </div>
          <label>
            Certificate Font Style
            <select name="fontStyle" value={form.fontStyle} onChange={onChange}>
              {options.fontStyles.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-issue" disabled={loading}>
            {loading ? 'Generating…' : 'Generate Certificate'}
          </button>
          <p className="hint center">
            <Link to="/issuer">Back to certificate management</Link>
          </p>
        </form>
        <aside className="issue-preview-aside">
          <p className="preview-label">Live preview</p>
          <CertificatePreview
            recipientName={form.recipientName || 'Recipient Name'}
            programTitle={previewTitle}
            issueDate={form.issueDate}
            institutionName="Your Institution"
            certificateId="PREVIEW"
          />
        </aside>
      </div>
    </div>
  );
}

function IssueSuccess({ cert, qr, verifyUrl, onList }) {
  return (
    <div className="issue-page issue-success-page">
      <div className="issue-hero">
        <h1>Certificate issued successfully</h1>
        <p className="issued-id-banner">
          Certificate ID: <strong>{cert.certificateId}</strong>
        </p>
      </div>

      <div className="issue-export-card card">
        <h2 className="issue-export-title">Export issued certificate</h2>
        <p className="muted small">
          Save the PDF, then open the public <Link to="/verify">Verify</Link> page and use <strong>Upload PDF or image</strong> to check it.
        </p>
        <div className="actions-row center">
          <DownloadCertificateButton certificateId={cert.certificateId} role="issuer" className="btn btn-primary" label="Download PDF" />
          <button type="button" className="btn btn-secondary" onClick={onList}>
            View all certificates
          </button>
          <Link to={`/verify/${encodeURIComponent(cert.certificateId)}`} className="btn btn-secondary">
            Open verification page
          </Link>
        </div>
      </div>

      <CertificatePreview
        recipientName={cert.recipientName}
        programTitle={cert.title}
        issueDate={cert.issueDate}
        institutionName="Institution"
        certificateId={cert.certificateId}
        qrCodeDataUrl={qr}
        minimalFooter
      />
      <p className="muted small center issue-verify-link">
        Verify online: <a href={verifyUrl}>{verifyUrl}</a>
      </p>
    </div>
  );
}
