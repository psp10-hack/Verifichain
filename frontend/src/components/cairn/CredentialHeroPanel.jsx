/** Product-themed hero panel (no stock photos). */
export default function CredentialHeroPanel() {
  return (
    <div className="vc-credential-panel" aria-hidden="true">
      <div className="vc-credential-panel-inner">
        <div className="vc-credential-panel-badge">PUBLIC VERIFY</div>
        <p className="vc-credential-panel-id">VC-DEMO-VALID-001</p>
        <ul className="vc-credential-panel-meta">
          <li>
            <span>Status</span>
            <strong className="vc-status-valid">VALID</strong>
          </li>
          <li>
            <span>Integrity</span>
            <strong>SHA-256 match</strong>
          </li>
          <li>
            <span>Institution</span>
            <strong>NIT Demo</strong>
          </li>
        </ul>
        <div className="vc-credential-panel-qr" title="QR encodes certificate ID">
          <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">
            <rect width="80" height="80" fill="#fff" rx="4" />
            <path fill="#111" d="M8 8h24v24H8zm4 4v16h16V12zm28-4h24v24H40zm4 4v16h16V12zM8 48h24v24H8zm4 4v16h16V56zm12-8h8v8h-8zm16 0h8v8h-8zm8 8h8v8h-8zm-16 8h8v8h-8zm16 0h8v8h-8zm-8-16h8v8h-8z" />
          </svg>
          <span>SCAN FOR ID</span>
        </div>
      </div>
    </div>
  );
}