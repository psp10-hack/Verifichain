import { verificationUrl } from '../utils/verifyUrl';
import { qrPayloadForCertificate, qrPngApiUrl } from '../utils/qrCode';
import CopyCertificateId from './CopyCertificateId';

export default function CertificatePreview({
  recipientName = 'Recipient Name',
  programTitle = 'Program Title',
  issueDate,
  institutionName = 'Issuing Institution',
  certificateId = 'VC-ID',
  qrCodeDataUrl,
  compact = false,
  minimalFooter = false,
}) {
  const formattedDate = issueDate
    ? new Date(issueDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  const displayId = qrPayloadForCertificate(certificateId) || 'VC-ID';
  const verifyPagePath = verificationUrl(displayId);
  const qrSrc = qrPngApiUrl(displayId) || qrCodeDataUrl || null;
  const scannable = Boolean(qrSrc);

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
          {scannable ? (
            <img
              src={qrSrc}
              width={128}
              height={128}
              alt={`QR code contains certificate ID ${displayId}`}
              className="cert-qr-image"
            />
          ) : (
            <motionQrPlaceholder />
          )}
          <span>SCAN FOR ID</span>
          <small className="cert-qr-id">{displayId === 'PREVIEW' ? 'Issued after Generate' : displayId}</small>
        </div>
      </div>
      {displayId !== 'PREVIEW' && !minimalFooter && <CopyCertificateId certificateId={displayId} />}
      {displayId !== 'PREVIEW' && !minimalFooter && scannable && (
        <p className="cert-scan-id-hint">
          QR contains: <strong>{displayId}</strong> (or a verify link if <code>PUBLIC_APP_URL</code> is your LAN IP)
        </p>
      )}
      {displayId !== 'PREVIEW' && !minimalFooter && (
        <p className="cert-verify-hint muted small">
          Or paste the ID on Verify. Web link: <span className="mono-inline">{verifyPagePath}</span>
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
  return (
    <div className="cert-qr-placeholder" aria-hidden>
      <span>QR after issue</span>
    </div>
  );
}