import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { downloadCertificatePdf } from '../utils/downloadCertificate';

export default function DownloadCertificateButton({
  certificateId,
  role: roleProp,
  className = 'btn btn-primary btn-sm',
  label = 'Download PDF',
  disabled = false,
}) {
  const { user, token } = useAuth();
  const role = roleProp || user?.role || 'student';
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const onClick = async () => {
    setErr('');
    setBusy(true);
    try {
      await downloadCertificatePdf(certificateId, { role, token });
    } catch (e) {
      setErr(e.message || 'Download failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="download-cert-btn-wrap">
      <button type="button" className={className} onClick={onClick} disabled={disabled || busy}>
        {busy ? 'Downloading…' : label}
      </button>
      {err && <span className="download-cert-err small">{err}</span>}
    </span>
  );
}