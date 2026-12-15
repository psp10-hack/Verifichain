import { useState } from 'react';

export default function CopyCertificateId({ certificateId, compact = false }) {
  const [copied, setCopied] = useState(false);
  const id = String(certificateId || '').toUpperCase();
  if (!id || id === 'PREVIEW') return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy certificate ID:', id);
    }
  };

  return (
    <div className="copy-cert-id">
      <p className="copy-cert-id-label">Certificate ID (same as QR)</p>
      <div className="copy-cert-id-row">
        <code className="copy-cert-id-value">{id}</code>
        <button type="button" className="btn btn-secondary btn-sm" onClick={copy}>
          {copied ? 'Copied' : 'Copy ID'}
        </button>
      </div>
      {!compact && (
        <p className="muted small">
          Google Lens may say “search barcode”—use <strong>Copy ID</strong>, iPhone Camera, or set{' '}
          <code>PUBLIC_APP_URL</code> in <code>backend/.env</code> to your Mac Wi‑Fi IP for phone verify links.
        </p>
      )}
    </div>
  );
}