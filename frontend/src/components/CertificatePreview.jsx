import { verificationUrl } from '../utils/verifyUrl';
import { qrPngApiUrl } from '../utils/qrCode';
import { certificateFontFamily } from '../utils/certificateFonts';
import CopyCertificateId from './CopyCertificateId';

export default function CertificatePreview({
  recipientName = 'Recipient Name',
  programTitle = 'Program Title',
  issueDate,
  institutionName = 'Issuing Institution',
  certificateId = 'VC-ID',
  institutionLogoDataUrl,
  fontStyle = 'Playfair Display',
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

  const displayId = String(certificateId || '').trim().toUpperCase() || 'VC-ID';
  const isPreview = displayId === 'PREVIEW';
  const verifyPagePath = verificationUrl(isPreview ? '' : displayId);
  const qrSrc = !isPreview ? qrCodeDataUrl || qrPngApiUrl(displayId) : null;
  const scannable = Boolean(qrSrc);
  const font = certificateFontFamily(fontStyle);

  return (
    <div className={`cert-preview ${compact ? 'cert-preview-compact' : ''}`} style={{ '--cert-font': font }}>
      <div className="cert-preview-frame">
        <DecorCorners />
        <div className="cert-preview-inner">
          {institutionLogoDataUrl && (
            <img src={institutionLogoDataUrl} alt="" className="cert-college-logo" />
          )}
          <div className="cert-brand">
            <span className="cert-shield">✓</span>
            <span>VerifiChain</span>
            <small>TAMPER PROOF</small>
          </div>
          <h2 className="cert-heading">CERTIFICATE</h2>
          <h3 className="cert-subheading">OF ACHIEVEMENT</h3>
          <p className="cert-label">THIS CERTIFICATE IS PROUDLY PRESENTED TO</p>
          <p className="cert-recipient cert-font-body">{recipientName}</p>
          <p className="cert-label">HAS SUCCESSFULLY COMPLETED THE PROGRAM</p>
          <p className="cert-program cert-font-body">{programTitle}</p>
          <p className="cert-date">ON {formattedDate.toUpperCase()}</p>
          <p className="cert-issuer">Issued by {institutionName}</p>
          <p className="cert-id">
            ID: <strong>{displayId}</strong>
          </p>
        </div>
        <div className="cert-qr-block">
          {scannable ? (
            <img
              src={qrSrc}
              width={128}
              height={128}
              alt={`QR code for certificate ${displayId}`}
              className="cert-qr-image"
            />
          ) : (
            <QrPlaceholder />
          )}
          <span className="cert-qr-label">SCAN FOR ID</span>
          <code className="cert-qr-id">{isPreview ? 'ID after issue' : displayId}</code>
        </div>
      </div>
      {!isPreview && !minimalFooter && <CopyCertificateId certificateId={displayId} />}
      {!isPreview && !minimalFooter && (
        <p className="cert-verify-hint muted small">
          Verify: enter <strong>{displayId}</strong> on the portal or scan QR (contains ID text or verify link).
          {!scannable && ' QR loads after issue.'}
        </p>
      )}
      {!isPreview && !minimalFooter && verifyPagePath && (
        <p className="cert-verify-hint muted small">
          Web: <span className="mono-inline">{verifyPagePath}</span>
        </p>
      )}
    </div>
  );
}

function DecorCorners() {
  return (
    <>
      <div className="cert-corner cert-corner-tr" />
      <div className="cert-corner cert-corner-bl" />
    </>
  );
}

function QrPlaceholder() {
  return (
    <div className="cert-qr-placeholder" aria-hidden>
      <span>QR</span>
    </div>
  );
}