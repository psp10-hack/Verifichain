import { verificationUrl } from '../utils/verifyUrl';

export default function CertificatePreview({
  recipientName = 'Recipient Name',
  programTitle = 'Program Title',
  issueDate,
  institutionName = 'Issuing Institution',
  certificateId = 'VC-ID',
  qrCodeDataUrl,
  compact = false,
}) {
  const formattedDate = issueDate
    ? new Date(issueDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  const verifyLink = verificationUrl(certificateId);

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
          <p className="cert-id">ID: {certificateId}</p>
        </div>
        <div className="cert-qr-block">
          {qrCodeDataUrl ? (
            <img src={qrCodeDataUrl} alt="Scan to verify" />
          ) : (
            <motionQr canvasLink={verifyLink} />
          )}
          <span>SCAN FOR ID</span>
          <small className="cert-qr-id">{certificateId}</small>
        </div>
      </div>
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

function motionQr({ canvasLink }) {
  return (
    <div className="cert-qr-placeholder" title={canvasLink}>
      QR
    </div>
  );
}