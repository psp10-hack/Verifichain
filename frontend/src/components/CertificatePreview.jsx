import { useEffect, useState } from 'react';
import { verificationUrl } from '../utils/verifyUrl';
import { qrDataUrlForCertificate } from '../utils/qrCode';

export default function CertificatePreview({
  recipientName = 'Recipient Name',
  programTitle = 'Program Title',
  issueDate,
  institutionName = 'Issuing Institution',
  certificateId = 'VC-ID',
  qrCodeDataUrl,
  compact = false,
}) {
  const [localQr, setLocalQr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (qrCodeDataUrl) {
      setLocalQr(qrCodeDataUrl);
      return;
    }
    qrDataUrlForCertificate(certificateId).then((url) => {
      if (!cancelled) setLocalQr(url);
    });
    return () => {
      cancelled = true;
    };
  }, [certificateId, qrCodeDataUrl]);

  const formattedDate = issueDate
    ? new Date(issueDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  const verifyPagePath = verificationUrl(certificateId);
  const displayId = String(certificateId).toUpperCase();

  return (
    <div className={`cert-preview ${compact ? 'cert-preview-compact' : ''}`}>
      <div className="cert-preview-frame">
        <motionDecor />
        <div className="cert-preview-inner">
          <div className="cert-brand">
            <span className="cert-shield">✓</span>
            <span>VerifiChain</span>
            <small>TAMPER PROOF</small>
          </div>
          <h2 className="cert-heading">CERTIFICATE</h2>
          <h3 className="cert-subheading">OF ACHIEVEMENT</h3>
          <p className="cert-label">THIS CERTIFICATE IS PROUDLY PRESENTED TO</p>
          <p className="cert-recipient">{recipientName}</p>
          <p className="cert-label">HAS SUCCESSFULLY COMPLETED THE PROGRAM</p>
          <p className="cert-program">{programTitle}</p>
          <p className="cert-date">ON {formattedDate.toUpperCase()}</p>
          <p className="cert-issuer">Issued by {institutionName}</p>
          <p className="cert-id">ID: {displayId}</p>
        </div>
        <div className="cert-qr-block">
          {localQr ? (
            <img src={localQr} alt={`QR code: certificate ID ${displayId}`} />
          ) : (
            <motionQrPlaceholder />
          )}
          <span>SCAN FOR ID</span>
          <small className="cert-qr-id">{displayId === 'PREVIEW' ? 'Generated on issue' : displayId}</small>
        </div>
      </div>
      {displayId !== 'PREVIEW' && (
        <p className="cert-verify-hint muted small">
          Phone scan shows ID only. Verify on the web: <span className="mono-inline">{verifyPagePath}</span>
        </p>
      )}
    </div>
  );
}

function motionDecor() {
  return (
    <>
      <div className="cert-corner cert-corner-tr" />
      <div className="cert-corner cert-corner-bl" />
    </>
  );
}

function motionQrPlaceholder() {
  return <div className="cert-qr-placeholder">QR</div>;
}