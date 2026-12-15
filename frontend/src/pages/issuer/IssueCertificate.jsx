import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, apiForm } from '../../api/client';
import DownloadCertificateButton from '../../components/DownloadCertificateButton';
import { useAuth } from '../../context/AuthContext';
import CertificatePreview from '../../components/CertificatePreview';

const CUSTOM_EVENT = '__custom__';

export default function IssueCertificate() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [options, setOptions] = useState({ events: [], fontStyles: [] });
  const [branding, setBranding] = useState({ institutionName: 'Your Institution', logoDataUrl: null });
  const [customCourse, setCustomCourse] = useState('');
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
  const [logoMessage, setLogoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api('/issuer/certificate-options', { token })
      .then((d) => {
        setOptions({
          events: d.data.events || [],
          fontStyles: d.data.fontStyles || ['Playfair Display', 'Georgia', 'Helvetica'],
        });
        setBranding({
          institutionName: d.data.institutionName || 'Your Institution',
          logoDataUrl: d.data.logoDataUrl || null,
        });
      })
      .catch(() =>
        setOptions({
          events: ['AI Learning Program', 'Full Stack Development (FSD) Capstone'],
          fontStyles: ['Playfair Display', 'Georgia', 'Helvetica', 'Montserrat'],
        })
      );
  }, [token]);

  const resolvedProgram =
    form.eventCourse === CUSTOM_EVENT ? customCourse.trim() : form.eventCourse.trim();

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
      const next = { ...f, [name]: value };
      if (name === 'eventCourse' && value !== CUSTOM_EVENT && !f.title) {
        next.title = value;
      }
      return next;
    });
  };

  const onLogoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoMessage('');
    setError('');
    try {
      const fd = new FormData();
      fd.append('logo', file);
      const res = await apiForm('/issuer/institution/logo', { formData: fd, token });
      setBranding((b) => ({ ...b, logoDataUrl: res.data.logoDataUrl }));
      setLogoMessage(res.data.message || 'Logo updated.');
    } catch (err) {
      setError(err.message);
    }
    e.target.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!resolvedProgram) {
      setError('Choose an event/course or enter a custom program name.');
      return;
    }
    setLoading(true);
    try {
      const body = {
        recipientName: form.recipientName.trim(),
        recipientEmail: form.recipientEmail.trim(),
        mobile: form.mobile.replace(/\s/g, ''),
        eventCourse: resolvedProgram,
        title: (form.title || resolvedProgram).trim(),
        courseInfo: resolvedProgram,
        fontStyle: form.fontStyle,
        issueDate: form.issueDate,
        expiryDate: form.expiryDate || undefined,
      };
      const data = await api('/issuer/certificates', { method: 'POST', body, token });
      setResult({ ...data.data, brandingSnapshot: branding, fontStyle: form.fontStyle });
    } catch (err) {
      setError(err.message || 'Could not issue certificate. Log in as an approved institution issuer.');
    } finally {
      setLoading(false);
    }
  };

  const previewTitle = (form.title || resolvedProgram || 'Your Program').trim() || 'Your Program';

  if (result) {
    const c = result.certificate;
    const snap = result.brandingSnapshot || branding;
    return (
      <IssueSuccess
        cert={c}
        qr={result.qrCodeDataUrl}
        verifyUrl={result.verifyUrl}
        branding={snap}
        fontStyle={result.fontStyle || c.fontStyle}
        onList={() => navigate('/issuer/certificates')}
      />
    );
  }

  return (
    <div className="issue-page">
      <div className="issue-hero">
        <h1>Create Your Certificate</h1>
        <p>Generate professional credentials with your college logo, chosen font, and QR-linked certificate ID.</p>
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
          {logoMessage && <p className="alert alert-success">{logoMessage}</p>}
          {!user?.institutionId && (
            <p className="alert alert-error">
              Log in as an <strong>issuer</strong> for an <strong>approved</strong> institution.
            </p>
          )}

          <div className="issue-logo-panel card">
            <h3 className="issue-logo-title">College logo</h3>
            <p className="muted small">PNG/JPEG/WebP, max 2MB. Shown on preview and downloaded PDF.</p>
            {branding.logoDataUrl && (
              <img src={branding.logoDataUrl} alt="Institution logo" className="issue-logo-thumb" />
            )}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onLogoFile} />
          </div>

          <label>
            Select Event / Course <span className="req">*</span>
            <select name="eventCourse" value={form.eventCourse} onChange={onChange} required>
              <option value="">Choose an event…</option>
              {options.events.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
              <option value={CUSTOM_EVENT}>Other — type custom event/course…</option>
            </select>
          </label>
          {form.eventCourse === CUSTOM_EVENT && (
            <label>
              Custom event / course name <span className="req">*</span>
              <input
                value={customCourse}
                onChange={(e) => setCustomCourse(e.target.value)}
                placeholder="e.g. Inter-College IoT Hackathon 2025"
                required
              />
            </label>
          )}
          <label>
            Certificate title (optional)
            <input
              name="title"
              value={form.title}
              onChange={onChange}
              placeholder="Defaults to event/course name"
            />
          </label>
          <label>
            Full Name <span className="req">*</span>
            <input
              name="recipientName"
              value={form.recipientName}
              onChange={onChange}
              placeholder="Enter full name"
              required
            />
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
              <span className="hint">Optional. After this date the certificate auto-expires.</span>
            </label>
          </div>
          <label>
            Certificate font style
            <select name="fontStyle" value={form.fontStyle} onChange={onChange}>
              {options.fontStyles.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <span className="hint">Live preview updates as you change this.</span>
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
            institutionName={branding.institutionName}
            institutionLogoDataUrl={branding.logoDataUrl}
            fontStyle={form.fontStyle}
            certificateId="PREVIEW"
          />
        </aside>
      </div>
    </div>
  );
}

function IssueSuccess({ cert, qr, verifyUrl, branding, fontStyle, onList }) {
  return (
    <div className="issue-page issue-success-page">
      <div className="issue-hero">
        <h1>Certificate issued successfully</h1>
        <p className="issued-id-banner">
          Certificate ID: <strong>{cert.certificateId}</strong>
        </p>
      </div>

      <div className="issue-export-card card">
        <h2 className="issue-export-title">Download certificate PDF</h2>
        <p className="muted small">
          PDF includes your college logo (if uploaded), selected font, QR code, and certificate ID text for Verify upload.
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
        institutionName={branding?.institutionName || 'Institution'}
        institutionLogoDataUrl={branding?.logoDataUrl}
        fontStyle={fontStyle || cert.fontStyle}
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