/** Four-stone cairn mark (from Cairn Agents Landing art direction). */
export default function CairnMark({ size = 28, className = '' }) {
  return (
    <svg
      className={`vc-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="currentColor"
    >
      <ellipse cx="16" cy="26" rx="9" ry="3.5" opacity="0.35" />
      <rect x="8" y="20" width="16" height="5" rx="2.5" />
      <rect x="10" y="13" width="12" height="5" rx="2.5" />
      <rect x="12" y="7" width="8" height="4.5" rx="2.2" />
      <rect x="14" y="2.5" width="4" height="3.5" rx="1.6" />
    </svg>
  );
}