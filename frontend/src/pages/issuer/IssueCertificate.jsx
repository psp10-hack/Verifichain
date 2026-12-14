import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function IssueCertificate() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    recipientName: '',
    recipientEmail: '',
    title: '',
    description: '',
    courseInfo: '',
    issueDate: new Date().toISOString().slice(0, 10),
    expiryDate: '',
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const body = { ...form, expiryDate: form.expiryDate || undefined };
      const data = await api('/issuer/certificates', { method: 'POST', body, token });
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="page-block">
        <h2 className="section-title">Certificate issued</h2>
        <div className="card">
          <p>
            ID: <strong>{result.certificate.certificateId}</strong>
          </p>
          {result.qrCodeDataUrl && (
            <img src={result.qrCodeDataUrl} alt="Verification QR code" className="qr-preview" />
          )}
          <p className="muted small">{result.verifyUrl}</p>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/issuer/certificates')}>
            View all certificates
          </button>
        </div>
      </div>
    );
  }

  return (
    <motionForm form={form} onChange={onChange} onSubmit={submit} error={error} loading={loading} />
  );
}

function motionForm({ form, onChange, onSubmit, error, loading }) {
  return (
    <div className="page-block">
      <h2 className="section-title">Issue certificate</h2>
      {error && <p className="alert alert-error">{error}</p>}
      <form className="form card" onSubmit={onSubmit}>
        <div className="form-row">
          <label>
            Recipient name
            <input name="recipientName" value={form.recipientName} onChange={onChange} required />
          </label>
          <label>
            Recipient email
            <input name="recipientEmail" type="email" value={form.recipientEmail} onChange={onChange} required />
          </label>
        </div>
        <label>
          Certificate title
          <input name="title" value={form.title} onChange={onChange} required />
        </label>
        <label>
          Course / achievement
          <input name="courseInfo" value={form.courseInfo} onChange={onChange} />
        </label>
        <label>
          Description
          <textarea name="description" rows={3} value={form.description} onChange={onChange} />
        </label>
        <div className="form-row">
          <label>
            Issue date
            <input name="issueDate" type="date" value={form.issueDate} onChange={onChange} required />
          </label>
          <label>
            Expiry date (optional)
            <input name="expiryDate" type="date" value={form.expiryDate} onChange={onChange} />
          </label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Issuing…' : 'Issue certificate'}
        </button>
      </form>
    </div>
  );
}